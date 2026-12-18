// Morse code signal lamp: tap the key to flash and beep, and the board decodes your taps into letters.
// Type a message into the Serial Monitor and it flashes it back in Morse.
// Board: Arduino Uno. No libraries needed.

const int KEY_PIN = 2;      // the Morse key (a push button to GND)
const int LAMP_PIN = 8;     // the signal lamp LED (through a resistor)
const int BUZZER_PIN = 7;   // a buzzer: beeps while the lamp is on
const int TONE_HZ = 700;    // the classic Morse note

const int UNIT = 150;       // one "dit" in milliseconds. Dah = 3 units, gaps: 1 (inside a letter), 3 (letters), 7 (words)

// Letters A-Z then digits 0-9, as dots and dashes.
const char *CODES[] = {
  ".-", "-...", "-.-.", "-..", ".", "..-.", "--.", "....", "..", ".---", "-.-", ".-..", "--",
  "-.", "---", ".--.", "--.-", ".-.", "...", "-", "..-", "...-", ".--", "-..-", "-.--", "--..",
  "-----", ".----", "..---", "...--", "....-", ".....", "-....", "--...", "---..", "----."
};

bool wasDown = false;
unsigned long downAt = 0, upAt = 0;
char symbol[8];             // the dots and dashes of the letter being tapped
int len = 0;
bool spaced = true;

void signal(bool on) {
  digitalWrite(LAMP_PIN, on ? HIGH : LOW);
  if (on) tone(BUZZER_PIN, TONE_HZ); else noTone(BUZZER_PIN);
}

char decode(const char *s) {
  for (int i = 0; i < 36; i++)
    if (strcmp(s, CODES[i]) == 0) return i < 26 ? 'A' + i : '0' + (i - 26);
  return '?';
}

void finishLetter() {
  if (len == 0) return;
  symbol[len] = 0;
  Serial.print(decode(symbol));
  len = 0;
  spaced = false;
}

void sendText(String text) {
  text.toUpperCase();
  for (unsigned int i = 0; i < text.length(); i++) {
    char c = text[i];
    if (c == ' ') { delay(UNIT * 4); continue; }          // 7 units between words (3 already waited)
    int idx = (c >= 'A' && c <= 'Z') ? c - 'A' : (c >= '0' && c <= '9') ? 26 + c - '0' : -1;
    if (idx < 0) continue;                                // skip anything Morse can't send
    for (const char *p = CODES[idx]; *p; p++) {
      signal(true);
      delay(*p == '.' ? UNIT : UNIT * 3);
      signal(false);
      delay(UNIT);                                        // 1-unit gap inside a letter
    }
    delay(UNIT * 2);                                      // makes 3 units between letters
  }
}

void setup() {
  Serial.begin(9600);
  pinMode(KEY_PIN, INPUT_PULLUP);
  pinMode(LAMP_PIN, OUTPUT);
  Serial.println("Tap the key, or type a message and press Enter.");
}

void loop() {
  unsigned long now = millis();
  bool down = digitalRead(KEY_PIN) == LOW;

  if (down && !wasDown && now - upAt > 20) {   // key pressed (20 ms ignores contact bounce)
    downAt = now;
    signal(true);
  }
  if (!down && wasDown && now - downAt > 20) { // key released: was it a dot or a dash?
    upAt = now;
    signal(false);
    if (len < 7) symbol[len++] = (now - downAt < UNIT * 2) ? '.' : '-';
  }
  wasDown = down;

  if (!down && len > 0 && now - upAt > UNIT * 3) finishLetter();          // a pause ends the letter
  if (!down && !spaced && now - upAt > UNIT * 7) { Serial.print(' '); spaced = true; }  // a longer one ends the word

  if (Serial.available()) {
    String msg = Serial.readStringUntil('\n');
    Serial.print("\nSending: "); Serial.println(msg);
    sendText(msg);
    Serial.println("Done.");
  }
}
