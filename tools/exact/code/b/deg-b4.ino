// A test jig: press the board onto the pins, press the button, and read PASS or the reason why not.
// Board: Arduino Uno. Rail -> 30k -> A0 -> 10k -> GND. The board's ground goes through 1 ohm to GND, and A1 looks at that ohm.
// D4 switches the supply of the board (high = on). D5 -> 1k -> rail: a weak push to find short circuits first.
// D2: the board's test pin. Its test program puts 1 kHz there. Button D3 to GND. Green lamp D8, red lamp D9.
const bool PRETEND = true;                       // true: six pretend boards. false: a real one

const byte SUPPLY = 4, WEAK = 5, SIGN = 2, BUTTON = 3, GREEN = 8, RED = 9;
int number = 0;

struct Board { float weak, rail, current, hertz; const char* story; };
const Board PRETENDED[6] = {
  { 0.74, 3.31, 48, 1000, "good" }, { 0.02, 0, 0, 0, "solder bridge" }, { 0.71, 2.71, 52, 1000, "wrong regulator" },
  { 0.75, 3.30, 47, 0, "not programmed" }, { 0.73, 3.29, 139, 1001, "chip the wrong way round" }, { 0.74, 3.32, 50, 999, "good" } };

float volts(byte pin, float factor) {            // the mean of 64 readings, against the inner 1.1 V
  if (PRETEND) { const Board& b = PRETENDED[(number - 1) % 6]; return pin == A1 ? b.current / 1000 : digitalRead(SUPPLY) ? b.rail : b.weak; }
  long sum = 0;
  for (byte i = 0; i < 64; i++) sum += analogRead(pin);
  return sum / 64.0 * 1.1 / 1024 * factor;
}
float hertz() {
  if (PRETEND) return PRETENDED[(number - 1) % 6].hertz;
  unsigned long high = pulseIn(SIGN, HIGH, 20000), low = pulseIn(SIGN, LOW, 20000);
  return high && low ? 1e6 / (high + low) : 0;
}

void allOff() { digitalWrite(SUPPLY, LOW); digitalWrite(WEAK, LOW); pinMode(WEAK, INPUT); }

const char* test(float& rail, float& current, float& f) {          // gives the first thing that's wrong, or nothing
  rail = current = f = 0;
  // 1. A short? Look before there's any power
  pinMode(WEAK, OUTPUT); digitalWrite(WEAK, HIGH); delay(100);
  float weak = volts(A0, 4);
  pinMode(WEAK, INPUT);
  if (weak < 0.2) return "short circuit";
  // 2. Now with power
  digitalWrite(SUPPLY, HIGH); delay(300);
  rail = volts(A0, 4); current = volts(A1, 1) * 1000; f = hertz();
  if (rail < 3.20 || rail > 3.40) return "rail";
  if (current > 80) return "too much current";
  if (current < 20) return "too little current";
  if (f < 950 || f > 1050) return "no sign of life";
  return nullptr;
}

void setup() {
  Serial.begin(115200);
  analogReference(INTERNAL);
  allOff();
  pinMode(SUPPLY, OUTPUT); pinMode(SIGN, INPUT); pinMode(BUTTON, INPUT_PULLUP); pinMode(GREEN, OUTPUT); pinMode(RED, OUTPUT);
  Serial.println("board,result,rail V,current mA,test pin Hz,ms");
}

void loop() {
  if (PRETEND) { if (number == 6) return; delay(400); }
  else if (digitalRead(BUTTON)) return;
  number++;
  digitalWrite(GREEN, LOW); digitalWrite(RED, LOW);
  unsigned long t = millis();
  float rail, current, f;
  const char* wrong = test(rail, current, f);
  allOff();                                      // whatever happened: no power on the pins any more
  digitalWrite(wrong ? RED : GREEN, HIGH);
  Serial.print(number); Serial.print(','); Serial.print(wrong ? wrong : "PASS"); Serial.print(',');
  Serial.print(rail, 2); Serial.print(','); Serial.print(current, 0); Serial.print(','); Serial.print(f, 0); Serial.print(',');
  Serial.print(millis() - t);
  if (PRETEND) { Serial.print("      (really: "); Serial.print(PRETENDED[number - 1].story); Serial.print(')'); }
  Serial.println();
  if (!PRETEND) { while (!digitalRead(BUTTON)) {} delay(50); }
}
