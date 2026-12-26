// Finds a motor's model from one step: how fast it gets (K) and how quickly (tau).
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

const int N = 60;                       // 60 readings, 10 ms apart
int track[N];

void setup() { startMotor(); }

void loop() {
  drive(0); delay(1000);
  long start = place();
  unsigned long next = micros();
  drive(200);
  for (int k = 0; k < N; k++) {
    next += 10000;
    while ((long)(micros() - next) < 0) { }
    track[k] = place() - start;
  }
  drive(0);
  for (int k = 4; k < N; k += 5) {
    Serial.print((k + 1) * 10); Serial.print(" ms   "); Serial.print(track[k]); Serial.println(" counts");
  }
  // The last 200 ms are a straight line. Its slope is the speed, and it meets zero at t = tau.
  float speed = (track[N - 1] - track[N - 21]) / 0.2;
  float tau = N * 0.01 - track[N - 1] / speed;
  Serial.print("Speed "); Serial.print(speed, 0);
  Serial.print(" counts/s,  K = "); Serial.print(speed / 200, 2);
  Serial.print(" counts/s per step of drive,  tau = "); Serial.print(tau * 1000, 0); Serial.println(" ms\n");
  delay(3000);
}
