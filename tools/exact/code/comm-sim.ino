// Team emblem communicator: ONLINE PROTOTYPE for Wokwi
// Same logic as the real badge. The radio and the voice are faked, so you can
// test the buttons, groups, lights and beeps before buying anything.
// Type 0-4 in the Serial Monitor and press Enter to make a pretend teammate
// in that group talk for 2 seconds.
#include <Adafruit_NeoPixel.h>

// ---------- Pins ----------
const int TALK_PIN   = D0;   // the emblem button: hold to talk
const int GROUP_PIN  = D1;   // small button: change group
const int LED_PIN    = D2;   // the LEDs behind the emblem
const int BUZZER_PIN = D3;   // stands in for the speaker online

// ---------- Groups ----------
struct Group { const char *name; uint8_t r, g, b; };
Group GROUPS[] = {
  { "Everyone",   255, 255, 255 },   // group 0 reaches every badge
  { "Red team",   255,   0,   0 },
  { "Blue team",    0,  60, 255 },
  { "Gold team",  255, 150,   0 },
  { "Green team",   0, 255,  60 },
};
const int NUM_GROUPS = sizeof(GROUPS) / sizeof(GROUPS[0]);
const int NUM_LEDS = 7;

// ---------- State ----------
enum State { IDLE, TALKING, LISTENING };
State state = IDLE;
int myGroup = 1;
uint8_t seq = 0;
unsigned long lastTalkDown = 0, lastRx = 0, nextSend = 0, lastGroupPress = 0;
bool talkWasHeld = false, groupWasDown = false;
int fakeGroup = -1;                       // the pretend teammate's group (-1 = nobody)
unsigned long fakeEnd = 0, nextFake = 0;

Adafruit_NeoPixel leds(NUM_LEDS, LED_PIN, NEO_GRB + NEO_KHZ800);

// ---------- Fake radio (the real badge uses ESP-NOW here) ----------
void radioSend() {
  seq++;
  if (seq % 20 == 0) Serial.printf("TX: voice packet %u to %s\n", seq, GROUPS[myGroup].name);
}

// Called for every packet that arrives, from any badge in range
void onPacket(int group) {
  if (group != myGroup && group != 0) return;   // not for my group
  if (state == TALKING) return;                 // can't listen while talking
  if (state == IDLE) {
    state = LISTENING;
    Serial.printf("Incoming: %s\n", GROUPS[group].name);
  }
  lastRx = millis();
}

// ---------- Actions ----------
void startTalking() { state = TALKING; tone(BUZZER_PIN, 1200, 60); Serial.println("Talking... (let go to stop)"); }
void stopTalking()  { state = IDLE;    tone(BUZZER_PIN, 800, 60);  Serial.println("Over."); }
void stopListening(){ state = IDLE;    tone(BUZZER_PIN, 800, 60);  Serial.println("Teammate finished."); }

void busy() {
  Serial.println("Busy: someone else is talking");
  leds.fill(leds.Color(255, 0, 0)); leds.show();
  tone(BUZZER_PIN, 300, 150);
  delay(150);
}

void nextGroup() {
  myGroup = (myGroup + 1) % NUM_GROUPS;
  Serial.printf("Group: %s\n", GROUPS[myGroup].name);
  for (int i = 0; i <= myGroup; i++) { tone(BUZZER_PIN, 1500, 40); delay(120); }  // beeps = group number + 1
}

void showLeds() {
  Group &g = GROUPS[myGroup];
  float k = 0.08;                                                       // idle: dim glow
  if (state == TALKING)   k = 1.0;                                      // talking: full brightness
  if (state == LISTENING) k = 0.55 + 0.45 * sin(millis() * 2 * PI / 400.0);   // listening: fast pulse
  leds.fill(leds.Color(g.r * k, g.g * k, g.b * k));
  leds.show();
}

void setup() {
  Serial.begin(115200);
  pinMode(TALK_PIN, INPUT_PULLUP);
  pinMode(GROUP_PIN, INPUT_PULLUP);
  leds.begin();
  Serial.println("Badge ready. Hold the TALK button to talk. Type 0-4 to fake a teammate.");
}

void loop() {
  unsigned long now = millis();

  // 1. Talk button. Bounces shorter than 60 ms count as still held.
  if (digitalRead(TALK_PIN) == LOW) lastTalkDown = now;
  bool talkHeld = now - lastTalkDown < 60;
  if (talkHeld && !talkWasHeld) {
    if (state == IDLE) startTalking();
    else if (state == LISTENING) busy();
  }
  if (!talkHeld && state == TALKING) stopTalking();
  talkWasHeld = talkHeld;

  // 2. Group button, only when idle
  bool groupDown = digitalRead(GROUP_PIN) == LOW;
  if (groupDown && !groupWasDown && now - lastGroupPress > 200 && state == IDLE) {
    lastGroupPress = now;
    nextGroup();
  }
  groupWasDown = groupDown;

  // 3. While talking, send a packet every 25 ms
  if (state == TALKING && now >= nextSend) { nextSend = now + 25; radioSend(); }

  // 4. Pretend teammate
  if (Serial.available()) {
    char c = Serial.read();
    if (c >= '0' && c < '0' + NUM_GROUPS) {
      fakeGroup = c - '0'; fakeEnd = now + 2000;
      Serial.printf("(A teammate in %s presses talk)\n", GROUPS[fakeGroup].name);
    }
  }
  if (fakeGroup >= 0 && now >= nextFake) {
    nextFake = now + 25;
    if (now > fakeEnd) fakeGroup = -1; else onPacket(fakeGroup);
  }

  // 5. No packets for 300 ms means the teammate has let go
  if (state == LISTENING && now - lastRx > 300) stopListening();

  showLeds();
  delay(5);
}
