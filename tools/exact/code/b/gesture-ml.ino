// Gesture recognition with machine learning, on the board itself.
// Teach it 3 gestures by example (10 tries each), then it recognises them with k-nearest-neighbours.
// Board: XIAO ESP32-S3 (or the nRF52840 Sense with its own IMU). Library: Adafruit MPU6050.
//
// How to use: press TEACH to choose a gesture (A, B or C), then press RECORD and do the gesture within 1 second.
// Do each gesture about 10 times. Then press RECORD with no gesture chosen... it just recognises.
#include <Adafruit_MPU6050.h>
#include <Wire.h>

Adafruit_MPU6050 imu;
const int TEACH = D0, RECORD = D1, LED = D2;
const int SAMPLES = 50;            // 50 readings at 50 Hz = 1 second per gesture
const int FEATURES = 12;           // 6 axes x (average, spread)
const int MAX_EXAMPLES = 60;
const char *NAMES[] = { "(recognise)", "A: punch", "B: wave", "C: circle" };

float examples[MAX_EXAMPLES][FEATURES];
int labels[MAX_EXAMPLES];
int count = 0;
int teaching = 0;                  // 0 = recognise, 1-3 = teaching that gesture

// Record one second of movement and squash it into 12 numbers ("features"):
// for each axis, the average and the spread (standard deviation).
void capture(float f[FEATURES]) {
  float sum[6] = {0}, sq[6] = {0};
  for (int i = 0; i < SAMPLES; i++) {
    sensors_event_t a, g, t;
    imu.getEvent(&a, &g, &t);
    float v[6] = { a.acceleration.x, a.acceleration.y, a.acceleration.z, g.gyro.x, g.gyro.y, g.gyro.z };
    for (int k = 0; k < 6; k++) { sum[k] += v[k]; sq[k] += v[k] * v[k]; }
    delay(20);
  }
  for (int k = 0; k < 6; k++) {
    float mean = sum[k] / SAMPLES;
    f[k * 2] = mean;
    f[k * 2 + 1] = sqrt(max(0.0f, sq[k] / SAMPLES - mean * mean));
  }
}

// k-nearest-neighbours: find the 3 recorded examples closest to this one, and let them vote.
int classify(const float f[FEATURES], float &confidence) {
  const int K = 3;
  float bestD[K] = { 1e9, 1e9, 1e9 }; int bestL[K] = { 0, 0, 0 };
  for (int i = 0; i < count; i++) {
    float d = 0;
    for (int k = 0; k < FEATURES; k++) d += (f[k] - examples[i][k]) * (f[k] - examples[i][k]);   // squared distance
    for (int j = 0; j < K; j++) if (d < bestD[j]) {        // keep the K smallest, in order
      for (int m = K - 1; m > j; m--) { bestD[m] = bestD[m - 1]; bestL[m] = bestL[m - 1]; }
      bestD[j] = d; bestL[j] = labels[i]; break;
    }
  }
  int votes[4] = {0};
  for (int j = 0; j < K; j++) votes[bestL[j]]++;
  int win = 1;
  for (int c = 2; c <= 3; c++) if (votes[c] > votes[win]) win = c;
  confidence = votes[win] / (float)K;
  return win;
}

void setup() {
  Serial.begin(115200);
  pinMode(TEACH, INPUT_PULLUP); pinMode(RECORD, INPUT_PULLUP); pinMode(LED, OUTPUT);
  Wire.begin();
  if (!imu.begin()) Serial.println("No MPU6050 found");
  imu.setAccelerometerRange(MPU6050_RANGE_8_G);
  imu.setGyroRange(MPU6050_RANGE_1000_DEG);
  Serial.println("TEACH picks a gesture, RECORD captures one example.");
}

bool tWas = false, rWas = false;
void loop() {
  bool t = digitalRead(TEACH) == LOW, r = digitalRead(RECORD) == LOW;
  if (t && !tWas) { teaching = (teaching + 1) % 4; Serial.printf("Mode: %s\n", NAMES[teaching]); }
  if (r && !rWas) {
    digitalWrite(LED, HIGH);                     // LED on while recording: do the gesture now
    float f[FEATURES];
    capture(f);
    digitalWrite(LED, LOW);
    if (teaching > 0 && count < MAX_EXAMPLES) {
      memcpy(examples[count], f, sizeof(f)); labels[count] = teaching; count++;
      Serial.printf("Learned example %d of %s\n", count, NAMES[teaching]);
    } else if (count >= 3) {
      float conf; int g = classify(f, conf);
      Serial.printf("I think that was %s (%.0f%% sure)\n", NAMES[g], conf * 100);
    } else Serial.println("Teach me some examples first.");
  }
  tWas = t; rWas = r;
  delay(10);
}
