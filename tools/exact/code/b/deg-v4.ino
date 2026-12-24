// Transistor gain meter for small NPN transistors.
// Board: Arduino Uno
// 5V -> 1 k -> collector and A0.  Pin 8 -> 470 k -> base and A1.  Emitter -> GND.

const float SUPPLY = 5.00;              // measure your Uno's 5V pin
const float RC = 1000.0, RB = 470000.0; // measure these too
const int DRIVE = 8;

float readVolts(int pin) {
  long total = 0;
  for (int i = 0; i < 500; i++) total += analogRead(pin);
  return total / 500.0 * SUPPLY / 1023.0;
}

void setup() {
  pinMode(DRIVE, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(DRIVE, LOW);   delay(200);
  float offVolts = readVolts(A0);                 // no base current: is it really off?
  digitalWrite(DRIVE, HIGH);  delay(200);
  float vc = readVolts(A0), vb = readVolts(A1);
  float ic = (SUPPLY - vc) / RC;                  // Ohm's law on the 1 k
  float ib = (SUPPLY - vb) / RB;                  // and on the 470 k
  if (offVolts < SUPPLY - 0.2) Serial.println("Conducts with no base current. Check the legs.");
  else if (ic < 0.00002)       Serial.println("No gain. Is it in the holes, and the right way round?");
  else {
    Serial.print("Ib ");       Serial.print(ib * 1e6, 1);   Serial.print(" uA   Ic ");
    Serial.print(ic * 1e3, 2); Serial.print(" mA   Vbe ");  Serial.print(vb, 2);
    if (vc < 0.3) Serial.println(" V   full on: the gain is higher than this circuit can show");
    else { Serial.print(" V   gain "); Serial.println(ic / ib, 0); }
  }
  delay(1500);
}
