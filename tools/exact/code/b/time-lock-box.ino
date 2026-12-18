// Time-lock box: a box that stays locked until a timer you set runs out. Turn the knob to set the time,
// press to lock. It remembers the time left through resets and flat batteries, and has an EMERGENCY open
// (hold the knob for 10 seconds) as well as the mechanical release built into the box that always works.
// Board: XIAO ESP32-C6 or S3. Libraries: ESP32Servo, Adafruit SSD1306, Adafruit GFX.
#include <ESP32Servo.h>
#include <Adafruit_SSD1306.h>
#include <Preferences.h>
#include <Wire.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
Servo latch;
Preferences store;
const int ENC_CLK = D0, ENC_DT = D1, ENC_SW = D2, LATCH = D3, BUZZ = D6;
const int OPEN_ANGLE = 10, LOCKED_ANGLE = 100;
const unsigned long EMERGENCY_HOLD = 10000;
long secondsLeft = 0;                        // 0 = unlocked
int setMinutes = 30;
unsigned long lastTick = 0, lastSave = 0;

int lastClk = HIGH;
int readTurn() {
  int clk = digitalRead(ENC_CLK), turn = 0;
  if (clk != lastClk && clk == LOW) turn = digitalRead(ENC_DT) == HIGH ? 1 : -1;
  lastClk = clk; return turn;
}

void save() { store.putLong("left", secondsLeft); lastSave = millis(); }

void unlock(const char *why) {
  secondsLeft = 0; save();
  latch.write(OPEN_ANGLE);
  Serial.printf("UNLOCKED (%s)\n", why);
  tone(BUZZ, 1200, 150); delay(200); tone(BUZZ, 1600, 300);
}

void setup() {
  Serial.begin(115200);
  pinMode(ENC_CLK, INPUT_PULLUP); pinMode(ENC_DT, INPUT_PULLUP); pinMode(ENC_SW, INPUT_PULLUP);
  latch.attach(LATCH, 500, 2500);
  Wire.begin(); oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  store.begin("timelock");
  // Carry on where we left off: the time left is saved every minute (and when locking)
  secondsLeft = store.getLong("left", 0);
  latch.write(secondsLeft > 0 ? LOCKED_ANGLE : OPEN_ANGLE);
  if (secondsLeft > 0) Serial.printf("Restarted while locked: %ld s left\n", secondsLeft);
  lastTick = millis();
}

unsigned long holdStart = 0; bool was = false;
void loop() {
  int turn = readTurn();
  bool down = digitalRead(ENC_SW) == LOW;
  bool press = down && !was; was = down;

  if (secondsLeft <= 0) {                     // UNLOCKED: set the time, press to lock
    setMinutes = constrain(setMinutes + turn * 5, 5, 24 * 60);
    if (press) {
      secondsLeft = setMinutes * 60L; save();
      latch.write(LOCKED_ANGLE);
      Serial.printf("Locked for %d minutes\n", setMinutes);
      tone(BUZZ, 800, 150);
    }
  } else {                                    // LOCKED: count down, watch for the emergency hold
    if (millis() - lastTick >= 1000) { lastTick += 1000; secondsLeft--; }
    if (millis() - lastSave > 60000) save();  // flash wears out: save once a minute, not every second
    if (secondsLeft <= 0) unlock("time's up");
    if (down) { if (!holdStart) holdStart = millis(); } else holdStart = 0;
    if (holdStart && millis() - holdStart > EMERGENCY_HOLD) {
      holdStart = 0;
      store.putInt("emerg", store.getInt("emerg", 0) + 1);    // kept so you both know it was used
      unlock("EMERGENCY");
    }
  }

  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
  if (secondsLeft <= 0) {
    oled.setTextSize(1); oled.setCursor(0, 0); oled.print("OPEN - set the time:");
    oled.setTextSize(3); oled.setCursor(4, 20); oled.printf("%d:%02d", setMinutes / 60, setMinutes % 60);
    oled.setTextSize(1); oled.setCursor(0, 56); oled.printf("Press to lock  (emerg. %d)", store.getInt("emerg", 0));
  } else {
    oled.setTextSize(1); oled.setCursor(0, 0); oled.print("LOCKED");
    oled.setTextSize(3); oled.setCursor(4, 20); oled.printf("%ld:%02ld", secondsLeft / 3600, (secondsLeft / 60) % 60);
    oled.setTextSize(2); oled.setCursor(100, 26); oled.printf("%02ld", secondsLeft % 60);
    oled.setTextSize(1); oled.setCursor(0, 56);
    if (holdStart) oled.printf("Emergency open in %lu s", (EMERGENCY_HOLD - (millis() - holdStart)) / 1000 + 1);
    else oled.print("Hold knob 10 s: emergency");
  }
  oled.display();
  delay(2);
}
