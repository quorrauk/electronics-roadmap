// Two LEDs breathe from one sine table. The one on pin 10 is corrected for your eye.
// Board: Arduino Uno

const int PLAIN = 9;
const int CORRECTED = 10;
const int N = 64;                    // steps in one breath
const int STEP_MS = 31;              // 64 x 31 ms = 1.98 s
byte table[N];

void setup() {
  pinMode(PLAIN, OUTPUT);
  pinMode(CORRECTED, OUTPUT);
  Serial.begin(115200);
  for (int i = 0; i < N; i++) {
    float angle = 2 * PI * i / N;                 // radians: once round the circle
    table[i] = round(127.5 + 127.5 * sin(angle)); // -1..1 becomes 0..255
    Serial.print(table[i]);
    Serial.print(i % 16 == 15 ? "\n" : " ");
  }
}

void loop() {
  static unsigned long next = 0, started = 0;
  static int i = 0;
  if (millis() < next) return;
  next = millis() + STEP_MS;
  int level = table[i];
  float fraction = level / 255.0;
  analogWrite(PLAIN, level);
  analogWrite(CORRECTED, round(255 * fraction * fraction));
  i++;
  if (i == N) {                                   // one whole breath done
    i = 0;
    Serial.print("Breath took ");
    Serial.print((millis() - started) / 1000.0, 2);
    Serial.println(" s");
    started = millis();
  }
}
