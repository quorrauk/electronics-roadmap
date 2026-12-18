// Steady-hand game: guide the loop along the wire without touching it.
// Touch START, travel the course, touch FINISH. Every touch of the course buzzes and counts as a fault.
// Board: Arduino Uno. No libraries needed.
// In Wokwi three push buttons stand in for the wire: COURSE, START and FINISH.

const int LOOP_COURSE = 2;    // the bent course wire (touching it pulls this pin to GND through the loop)
const int START_PAD = 3;      // a bare patch at the start end
const int FINISH_PAD = 4;     // a bare patch at the finish end
const int RED_LED = 9, GREEN_LED = 10, BUZZER = 8;

const int MAX_FAULTS = 3;     // lives
enum State { WAITING, PLAYING, WON, LOST };
State state = WAITING;
int faults = 0;
unsigned long startTime = 0, lastTouch = 0;
bool touching = false;

void showState() {
  digitalWrite(GREEN_LED, state == WON || state == WAITING);
  digitalWrite(RED_LED, state == LOST);
}

void begin() {
  state = PLAYING; faults = 0; startTime = millis();
  tone(BUZZER, 1000, 100);
  Serial.println("GO! Don't touch the wire...");
}

void setup() {
  Serial.begin(9600);
  pinMode(LOOP_COURSE, INPUT_PULLUP);
  pinMode(START_PAD, INPUT_PULLUP);
  pinMode(FINISH_PAD, INPUT_PULLUP);
  pinMode(RED_LED, OUTPUT);
  pinMode(GREEN_LED, OUTPUT);
  showState();
  Serial.println("Touch START to begin.");
}

void loop() {
  unsigned long now = millis();
  bool course = digitalRead(LOOP_COURSE) == LOW;   // LOW = the loop is touching that metal
  bool start = digitalRead(START_PAD) == LOW;
  bool finish = digitalRead(FINISH_PAD) == LOW;

  if (start && state != PLAYING) begin();

  if (state == PLAYING) {
    // Only count a new touch: the loop must have been clear for 300 ms, so one wobble = one fault.
    if (course && !touching && now - lastTouch > 300) {
      faults++;
      tone(BUZZER, 200, 400);
      digitalWrite(RED_LED, HIGH);
      Serial.print("BZZT! Faults: "); Serial.print(faults); Serial.print(" of "); Serial.println(MAX_FAULTS);
      if (faults >= MAX_FAULTS) {
        state = LOST;
        Serial.println("Out of lives. Touch START to try again.");
      }
    }
    if (course) lastTouch = now;
    if (!course && now - lastTouch > 300 && state == PLAYING) digitalWrite(RED_LED, LOW);

    if (finish && state == PLAYING) {
      state = WON;
      float secs = (now - startTime) / 1000.0;
      Serial.print("FINISHED in "); Serial.print(secs, 1); Serial.print(" s with ");
      Serial.print(faults); Serial.println(" faults!");
      for (int f = 600; f <= 1400; f += 200) { tone(BUZZER, f, 120); delay(140); }   // victory jingle
    }
  }
  touching = course;
  if (state != PLAYING) showState();
  delay(5);
}
