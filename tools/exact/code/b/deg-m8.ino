// A sine made from adding and multiplying, compared with the built-in one.
// Board: Arduino Uno

float seriesSin(float x, int terms) {
  float term = x, sum = x;
  for (int n = 1; n < terms; n++) {
    term *= -x * x / ((2 * n) * (2 * n + 1));    // each term comes from the last one
    sum += term;
  }
  return sum;
}

// The same 3 terms, worked from the inside out with the divisions done beforehand.
float quickSin(float x) {
  float x2 = x * x;
  return x * (1 + x2 * (-0.1666667 + x2 * 0.008333333));
}

// Bring any angle back to between -90 and 90 degrees, where the series is accurate.
float fold(float x) {
  x = fmod(x, 2 * PI);
  if (x > PI) x -= 2 * PI;
  if (x < -PI) x += 2 * PI;
  if (x > PI / 2) x = PI - x;
  if (x < -PI / 2) x = -PI - x;
  return x;
}

void row(int degrees) {
  float x = degrees * PI / 180;
  Serial.print(degrees);
  for (int terms = 1; terms <= 5; terms++) {
    Serial.print("\t");
    Serial.print(seriesSin(x, terms), 4);
  }
  Serial.print("\t");  Serial.print(sin(x), 4);
  Serial.print("\t");  Serial.println(seriesSin(fold(x), 5), 4);
}

void timeThem() {
  volatile float x = 1.0, y;                     // volatile: don't skip the work
  unsigned long t0 = micros();
  for (int i = 0; i < 500; i++) y = seriesSin(x, 3);
  unsigned long t1 = micros();
  for (int i = 0; i < 500; i++) y = seriesSin(x, 5);
  unsigned long t2 = micros();
  for (int i = 0; i < 500; i++) y = sin(x);
  unsigned long t3 = micros();
  for (int i = 0; i < 500; i++) y = quickSin(x);
  unsigned long t4 = micros();
  Serial.print("Series, 3 terms: "); Serial.print((t1 - t0) / 500.0, 1); Serial.println(" us");
  Serial.print("Series, 5 terms: "); Serial.print((t2 - t1) / 500.0, 1); Serial.println(" us");
  Serial.print("Built-in sin():  "); Serial.print((t3 - t2) / 500.0, 1); Serial.println(" us");
  Serial.print("quickSin():      "); Serial.print((t4 - t3) / 500.0, 1); Serial.println(" us");
}

void setup() {
  Serial.begin(115200);
  Serial.println("deg\t1 term\t2\t3\t4\t5\tsin()\tfolded");
  const int angles[] = {10, 30, 60, 90, 180, 360};
  for (int i = 0; i < 6; i++) row(angles[i]);
  timeThem();
}

void loop() { }
