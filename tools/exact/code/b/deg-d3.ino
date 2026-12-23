// Pedestrian crossing: a state machine held in a table.
// Board: Arduino Uno

const int CAR_RED = 2, CAR_AMBER = 3, CAR_GREEN = 4, WALK_RED = 5, WALK_GREEN = 6, BUTTON = 7;

enum State { CARS_GO, CARS_STOPPING, WALK, WALK_ENDING, CARS_READY };
struct Row { const char* name; byte lights; unsigned long ms; State next; };

//                              WALK_GREEN WALK_RED CAR_GREEN CAR_AMBER CAR_RED
const Row table[] = {
  {"cars go",       0b01100, 5000, CARS_STOPPING},   // also needs the button
  {"cars stopping", 0b01010, 3000, WALK},
  {"walk",          0b10001, 5000, WALK_ENDING},
  {"walk ending",   0b01001, 2000, CARS_READY},
  {"cars ready",    0b01011, 2000, CARS_GO},
};

State state;
unsigned long entered;
bool waiting = false;                      // somebody has pressed the button

void enter(State s) {
  state = s;
  entered = millis();
  for (int i = 0; i < 5; i++) digitalWrite(CAR_RED + i, bitRead(table[s].lights, i));
  if (s == WALK) waiting = false;          // their turn has come
  Serial.print(entered / 1000.0, 1);  Serial.print(" s  ");
  Serial.println(table[s].name);
}

void setup() {
  for (int pin = CAR_RED; pin <= WALK_GREEN; pin++) pinMode(pin, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
  Serial.begin(115200);
  enter(CARS_GO);
}

void loop() {
  if (digitalRead(BUTTON) == LOW && !waiting) {
    waiting = true;
    Serial.println("        button: wait");
  }
  bool timeUp = millis() - entered >= table[state].ms;
  if (timeUp && (state != CARS_GO || waiting)) enter(table[state].next);
}
