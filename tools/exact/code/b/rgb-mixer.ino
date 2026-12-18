// RGB colour mixer: three knobs set the red, green and blue brightness of one RGB LED.
// Board: Arduino Uno. No libraries needed.

const int RED_PIN = 9, GREEN_PIN = 10, BLUE_PIN = 11;   // PWM pins (marked ~ on the board)
const int RED_KNOB = A0, GREEN_KNOB = A1, BLUE_KNOB = A2;

int lastR = -1, lastG = -1, lastB = -1;

// analogRead gives 0..1023; analogWrite wants 0..255, so divide by 4.
int level(int knobPin) {
  return analogRead(knobPin) / 4;
}

void setup() {
  Serial.begin(9600);
  pinMode(RED_PIN, OUTPUT);
  pinMode(GREEN_PIN, OUTPUT);
  pinMode(BLUE_PIN, OUTPUT);
  Serial.println("Turn the knobs to mix a colour.");
}

void loop() {
  int r = level(RED_KNOB), g = level(GREEN_KNOB), b = level(BLUE_KNOB);
  analogWrite(RED_PIN, r);
  analogWrite(GREEN_PIN, g);
  analogWrite(BLUE_PIN, b);

  // Only print when a value really changes (by more than 3), so the monitor isn't flooded.
  if (abs(r - lastR) > 3 || abs(g - lastG) > 3 || abs(b - lastB) > 3) {
    char hex[8];
    sprintf(hex, "#%02X%02X%02X", r, g, b);
    Serial.print("R "); Serial.print(r);
    Serial.print("  G "); Serial.print(g);
    Serial.print("  B "); Serial.print(b);
    Serial.print("  web colour "); Serial.println(hex);
    lastR = r; lastG = g; lastB = b;
  }
  delay(20);
}
