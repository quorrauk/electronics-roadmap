// The same motor and the same gain, but a slower and slower loop. When does it break?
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

const float KP = 3;                     // drive for each count of error
const int GOAL = 175;                   // half a turn

void attempt(int ms) {
  drive(0); delay(800);
  long start = place(), top = 0, end = 0, low = 9999;
  unsigned long next = millis();
  int steps = 3000 / ms;
  for (int k = 0; k < steps; k++) {
    long x = place() - start;
    drive(KP * (GOAL - x));             // look, decide, push, and then wait
    next += ms;
    while ((long)(millis() - next) < 0) {
      long y = place() - start;
      if (y > top) top = y;
      if (millis() - (next - ms) < (unsigned long)ms && k > steps * 2 / 3) { if (y > end) end = y; if (y < low) low = y; }
    }
  }
  Serial.print("every "); Serial.print(ms); Serial.print(" ms   overshoot ");
  Serial.print(100.0 * (top - GOAL) / GOAL, 0); Serial.print("%   still swinging by ");
  Serial.print(end - low); Serial.println(end - low > 60 ? " counts: UNSTABLE" : " counts");
}

void setup() { startMotor(); }

void loop() {
  int tries[] = {5, 10, 20, 50, 100, 150, 200};
  for (int ms : tries) attempt(ms);
  Serial.println();
  delay(3000);
}
