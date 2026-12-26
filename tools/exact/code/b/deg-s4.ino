// Holds the light at a sensor steady with a PI loop, and shows how hard the lamp has to work.
// Board: Arduino Uno
// White LED with 220 ohm on pin 9, pointing at a light sensor: 5V -> sensor -> A0, 10 k from A0 to GND.

const float KP = 0.2, KI = 6;
const float DT = 0.01;                  // seconds between two steps
const int TARGET = 500;                 // a reading of A0, 0 to 1023
float total = 0;                        // the integral, in units of drive
unsigned long next;
int count = 0;

void setup() {
  Serial.begin(115200);
  pinMode(9, OUTPUT);
  next = micros();
}

void loop() {
  while ((long)(micros() - next) < 0) { }
  next += 10000;                        // 100 times a second

  int light = analogRead(A0);
  float error = TARGET - light;
  float wanted = KP * error + total + KI * error * DT;
  float drive = constrain(wanted, 0, 255);
  if (drive == wanted) total += KI * error * DT;     // don't wind up when the lamp can't do more
  analogWrite(9, drive);

  if (++count == 20) {                  // five lines a second for the Serial Plotter
    count = 0;
    Serial.print("target:"); Serial.print(TARGET);
    Serial.print(" light:"); Serial.print(light);
    Serial.print(" drive:"); Serial.println(drive);
  }
}
