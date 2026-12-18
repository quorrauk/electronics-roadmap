// Motorised helmet faceplate: press the button (or tap the helmet) and the faceplate opens or closes smoothly,
// with the eyes fading on when it's closed.
// Board: XIAO ESP32-S3. Library: ESP32Servo.
#include <ESP32Servo.h>

const int SERVO_L = D0, SERVO_R = D1;   // one servo each side of the hinge
const int BUTTON = D2;
const int EYES = D3;                    // LED eye panels through a transistor (an LED online)
const int CLOSED = 10, OPEN = 100;      // servo angles: set these for your hinge (see "Set the end points")
const int MOVE_MS = 900;                // how long a full open or close takes

Servo left, right;
float pos = CLOSED;                     // where the faceplate is now
int target = CLOSED;
float startPos = CLOSED;
unsigned long moveStart = 0;

// The two servos face opposite ways, so one turns the mirror image of the other.
void writeBoth(float angle) {
  left.write(angle);
  right.write(180 - angle);
}

// Smooth start and stop: an "ease in-out" curve. x goes 0..1 in time, the result goes 0..1 in position,
// slow at both ends and fastest in the middle, like a real mechanism.
float ease(float x) { return x < 0.5 ? 2 * x * x : 1 - pow(-2 * x + 2, 2) / 2; }

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
  ledcAttach(EYES, 5000, 8);            // PWM so the eyes can fade
  left.setPeriodHertz(50);  left.attach(SERVO_L, 500, 2500);
  right.setPeriodHertz(50); right.attach(SERVO_R, 500, 2500);
  writeBoth(pos);
  Serial.println("Press the button to open or close the faceplate.");
}

bool was = false;
void loop() {
  bool down = digitalRead(BUTTON) == LOW;
  if (down && !was) {                    // a new press: reverse direction, from wherever it is now
    target = (target == CLOSED) ? OPEN : CLOSED;
    startPos = pos;
    moveStart = millis();
    Serial.println(target == OPEN ? "Opening" : "Closing");
  }
  was = down;

  float span = abs(target - startPos) / float(OPEN - CLOSED);   // a half-finished move takes half the time
  float x = span > 0 ? (millis() - moveStart) / (MOVE_MS * span) : 1;
  if (x > 1) x = 1;
  pos = startPos + (target - startPos) * ease(x);
  writeBoth(pos);

  // Eyes: full when closed, off when open, fading with the faceplate
  float closedness = 1 - (pos - CLOSED) / float(OPEN - CLOSED);
  ledcWrite(EYES, 255 * closedness * closedness);
  delay(15);
}
