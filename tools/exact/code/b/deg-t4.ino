// Turns a shaft to an angle and holds it, to a specification. Then it marks itself.
// Board: Arduino Uno
// TB6612FNG: PWMA 5, AIN1 7, AIN2 8, STBY 4. Encoder: A on 2, B on 3. The motor has its own battery.

#define SIMULATE 1                      // 1: a pretend motor, so it runs with no parts. 0: your real one.

const int PWMA = 5, AIN1 = 7, AIN2 = 8, STBY = 4, ENC_A = 2, ENC_B = 3;
volatile long counts = 0;
void tick() { if (digitalRead(ENC_B)) counts--; else counts++; }

float simDrive = 0, simSpeed = 0, simPlace = 0;
unsigned long simLast = 0;
void simulate() {                       // full speed 1,800 counts a second, time constant 80 ms, some friction
  float dt = (micros() - simLast) / 1e6;
  simLast = micros();
  float push = abs(simDrive) < 15 ? 0 : simDrive;
  float target = push / 255 * 1800, was = simSpeed;
  simSpeed = target + (simSpeed - target) * exp(-dt / 0.08);
  simPlace += target * dt - (simSpeed - was) * 0.08;
}

void drive(int u) {                     // -255 to 255
  u = constrain(u, -255, 255);
  if (SIMULATE) { simulate(); simDrive = u; return; }
  digitalWrite(AIN1, u > 0); digitalWrite(AIN2, u < 0);
  analogWrite(PWMA, abs(u));
}

long place() {                          // where the shaft is, in counts
  if (SIMULATE) { simulate(); return (long)simPlace; }
  noInterrupts(); long c = counts; interrupts();
  return c;
}

void startMotor() {
  Serial.begin(115200);
  pinMode(PWMA, OUTPUT); pinMode(AIN1, OUTPUT); pinMode(AIN2, OUTPUT); pinMode(STBY, OUTPUT);
  digitalWrite(STBY, HIGH);
  pinMode(ENC_A, INPUT_PULLUP); pinMode(ENC_B, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(ENC_A), tick, RISING);
}

const float COUNTS = 350;               // for one turn of the output shaft
float KP = 0.8, KD = 0;                 // yours to choose

float worst, settled, left;
void move(float degrees) {
  long start = place();
  float goal = degrees / 360 * COUNTS, last = 0, speed = 0;
  unsigned long next = micros();
  worst = 0; settled = 0;
  for (int k = 0; k < 200; k++) {       // one second, 200 steps a second
    float x = place() - start;
    speed += 0.3 * ((x - last) / 0.005 - speed);      // the encoder is coarse, so smooth it a little
    last = x;
    drive(KP * (goal - x) - KD * speed);
    float off = (goal - x) / COUNTS * 360;
    if (-off * (degrees > 0 ? 1 : -1) > worst) worst = -off * (degrees > 0 ? 1 : -1);
    if (abs(off) > 3) settled = k * 0.005;
    left = off;
    next += 5000;
    while ((long)(micros() - next) < 0) { }
  }
  Serial.print(degrees > 0 ? "+" : ""); Serial.print(degrees, 0);
  Serial.print(" degrees:  overshoot "); Serial.print(100 * worst / abs(degrees), 0);
  Serial.print("%   settled after "); Serial.print(settled, 2);
  Serial.print(" s   error "); Serial.print(left, 1);
  bool ok = worst / abs(degrees) < 0.10 && settled < 0.30 && abs(left) < 3;
  Serial.println(ok ? "   PASS" : "   FAIL");
}

void setup() { startMotor(); }

void loop() {
  move(90);
  move(-90);
  drive(0);
  delay(2000);
}
