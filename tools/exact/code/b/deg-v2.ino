// Diode thermometer. A diode loses about 2 millivolts for every degree it warms up.
// Board: Arduino Uno
// 5V -> 10 k -> A0 and the diode's plain end. The striped end goes to GND.

const float MV_PER_DEGREE = -2.1;       // yours may be anywhere from -1.8 to -2.3
const float REF_MV = 1100.0;            // the Uno's internal reference, about 1.1 V
float knownTemp = 21.0;                 // type the real room temperature to correct this
float knownMv = 0;

float diodeMv() {                       // 2,000 readings averaged: finer than one step
  long total = 0;
  for (int i = 0; i < 2000; i++) total += analogRead(A0);
  return total / 2000.0 * REF_MV / 1024.0;
}

void setup() {
  Serial.begin(9600);
  analogReference(INTERNAL);            // measure 0 to 1.1 V in place of 0 to 5 V
  for (int i = 0; i < 20; i++) { analogRead(A0); delay(10); }   // let it settle
  knownMv = diodeMv();
  Serial.println("Type the room temperature and press Enter.");
}

void loop() {
  float mv = diodeMv();
  if (Serial.available()) {
    knownTemp = Serial.parseFloat();
    knownMv = mv;
    delay(10);
    while (Serial.available()) Serial.read();
  }
  float temp = knownTemp + (mv - knownMv) / MV_PER_DEGREE;
  Serial.print(mv, 1);    Serial.print(" mV   ");
  Serial.print(temp, 1);  Serial.println(" C");
  delay(500);
}
