// Beacon rover: turns round, drives to the brightest beacon it hasn't found yet, and reports its rate.
// Board: Arduino Uno
// TB6612FNG: STBY 4, PWMA 5, PWMB 6, AIN1 7, AIN2 8, BIN1 9, BIN2 10.
// Phototransistor in a tube: collector to 5V, emitter to A0, 10 k from A0 to GND.

const int RATES[4] = {400, 500, 600, 800};   // hertz
const int N = 200;
const float WEAKEST = 4;
int samples[N];
int wave[40];
float strength[4];
bool found[4];

// Measure these three on your own rover.
const float MS_PER_DEGREE = 6;               // time to turn on the spot
const float MS_PER_CM = 50;                  // time to drive
const float NEAR = 250;                      // strength at 15 cm

void listen() {
  unsigned long next = micros();
  long total = 0;
  for (int k = 0; k < N; k++) {
    while ((long)(micros() - next) < 0) { }
    next += 250;
    samples[k] = analogRead(A0);
    total += samples[k];
  }
  int middle = total / N;
  for (byte r = 0; r < 4; r++) {
    long s = 0, c = 0;
    int step = RATES[r] / 100, turn = 0;     // 40 steps x 100 Hz = 4,000
    for (int k = 0; k < N; k++) {
      s += (long)(samples[k] - middle) * wave[turn];
      c += (long)(samples[k] - middle) * wave[(turn + 10) % 40];
      turn = (turn + step) % 40;
    }
    strength[r] = 2 * sqrt((float)s * s + (float)c * c) / N / 100;
  }
}

void motors(int left, int right) {            // -255 to 255
  digitalWrite(7, left > 0);  digitalWrite(8, left < 0);   analogWrite(5, abs(left));
  digitalWrite(9, right > 0); digitalWrite(10, right < 0); analogWrite(6, abs(right));
}

void halt() { motors(0, 0); delay(150); }     // let it settle before listening

void turn(float degrees) {
  motors(degrees > 0 ? -150 : 150, degrees > 0 ? 150 : -150);
  delay(abs(degrees) * MS_PER_DEGREE);
  halt();
}

void drive(float cm) {
  motors(150, 150);
  delay(cm * MS_PER_CM);
  halt();
}

int brightest() {                             // the strongest one not found yet, or -1
  int best = -1;
  for (byte r = 0; r < 4; r++)
    if (!found[r] && strength[r] >= WEAKEST && (best < 0 || strength[r] > strength[best])) best = r;
  return best;
}

void report(byte r) {
  found[r] = true;
  Serial.print("Found "); Serial.println(RATES[r]);
  for (int i = 0; i < RATES[r] / 100; i++) {  // 4, 5, 6 or 8 flashes
    digitalWrite(LED_BUILTIN, HIGH); delay(200);
    digitalWrite(LED_BUILTIN, LOW);  delay(200);
  }
}

void setup() {
  Serial.begin(115200);
  for (byte p = 4; p <= 10; p++) pinMode(p, OUTPUT);
  pinMode(LED_BUILTIN, OUTPUT);
  for (int i = 0; i < 40; i++) wave[i] = round(100 * sin(2 * PI * i / 40));
  digitalWrite(4, HIGH);                      // wake the motor driver
  randomSeed(analogRead(A5));
  delay(3000);                                // time to put it down
}

void loop() {
  float top = 0;
  int which = -1, angle = 0;
  for (int step = 0; step < 24; step++) {     // one full turn, 15 degrees at a time
    listen();
    int r = brightest();
    if (r >= 0 && strength[r] > top) { top = strength[r]; which = r; angle = step * 15; }
    turn(15);
  }
  if (which < 0) { turn(random(360)); drive(40); return; }   // nothing in sight
  if (angle) turn(angle > 180 ? angle - 360 : angle);
  if (top >= NEAR) { report(which); return; }
  float distance = 15 * sqrt(NEAR / top);     // brightness falls with the square of distance
  drive(max(min((distance - 10) * 0.7, 60.0), 3.0));
}
