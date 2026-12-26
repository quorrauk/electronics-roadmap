// A smooth knob with clicks that aren't there. Board: Arduino Uno.
// Knob: outer legs to 5V and GND, middle leg to A0. Pin 9: LED with 220 ohm in Wokwi. For real: 1 kohm to a 2N2222, which switches a coin vibration motor.
const int KNOB = A0, MOTOR = 9;
const int CLICKS = 12;                            // over the whole turn
const int KICK_MS = 12;                           // longer: a thud. Shorter: a tick
int now = 0; long count = 0; unsigned long until = 0;
int read4() { long s = 0; for (int i = 0; i < 4; i++) s += analogRead(KNOB); return s / 4; }
void setup() { pinMode(MOTOR, OUTPUT); Serial.begin(115200); now = read4() * (long)CLICKS / 1024; }
void loop() {
  int raw = read4(); int width = 1024 / CLICKS;
  // TODO 1: which click are we in? But only change if you're at least a sixth of a width past the edge
  int next = raw / width;
  if (next != now) {
    int d = next - now; now = next; count++;
    // TODO 2: kick: motor fully on, and remember when to stop (millis() + KICK_MS). At both ends kick three times as long
    Serial.print("click "); Serial.print(count); Serial.print(d > 0 ? "  up to " : "  down to "); Serial.println(now);
  }
  if (until && (long)(millis() - until) >= 0) { digitalWrite(MOTOR, LOW); until = 0; }
}
