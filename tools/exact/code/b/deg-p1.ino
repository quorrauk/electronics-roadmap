// Drives a motor both ways through an H-bridge, and shows the difference between coasting and braking.
// Board: Arduino Uno
// L293D: leg 1 (enable) pin 5, leg 2 (input 1) pin 7, leg 7 (input 2) pin 8. Motor on legs 3 and 6.

void motor(int speed) {                     // -255 to 255
  digitalWrite(7, speed > 0);
  digitalWrite(8, speed < 0);
  analogWrite(5, abs(speed));
}

void coast() { analogWrite(5, 0); }         // all four switches open: it rolls to a stop
void brake() {                              // both motor legs to ground: it stops itself
  digitalWrite(7, LOW); digitalWrite(8, LOW);
  digitalWrite(5, HIGH);
}

void say(const char *what) { Serial.println(what); }

void setup() {
  Serial.begin(115200);
  pinMode(5, OUTPUT); pinMode(7, OUTPUT); pinMode(8, OUTPUT);
}

void loop() {
  say("Speeding up");
  for (int s = 0; s <= 255; s += 5) { motor(s); delay(40); }
  delay(1500);
  say("Coast");
  coast(); delay(3000);
  say("Full speed, then brake");
  motor(255); delay(2000);
  brake(); delay(3000);
  say("Backwards, half speed");
  motor(-128); delay(3000);
  say("Stop for a moment before you turn round");
  brake(); delay(500);
}
