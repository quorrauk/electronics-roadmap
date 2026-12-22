// Team emblem communicator: ONLINE PROTOTYPE for Wokwi
// Same controls and logic as the real badge. The radio and the voice are faked,
// so you can test buttons, the ring, status colours and SOS before buying anything.
// You are badge 1. Type these in the Serial Monitor and press Enter:
//   v2   badge 2 talks to everyone for 2 seconds   (v3, v4 too)
//   d2   badge 2 calls you directly
//   s2r  badge 2 sets status red   (g = green, y = yellow, r = red, n = none)
//   o3   badge 3 sends an SOS
#include <Adafruit_NeoPixel.h>

// ---------- Pins (the same as the real badge) ----------
const int TALK_PIN   = D0;   // emblem button: hold to talk
const int SELECT_PIN = D1;   // choose who you talk to
const int LED_PIN    = D2;   // 12-LED ring
const int STATUS_PIN = D3;   // your status colour
const int BUZZER_PIN = D6;   // stands in for the speaker online

// ---------- Settings ----------
const int NUM_LEDS = 12;
const int MAX_BADGES = 4;
const unsigned long HOLD_MS = 600, SOS_MS = 3000, GONE_AFTER = 15000;
struct Colour { uint8_t r, g, b; };
const Colour BADGE_COLOUR[MAX_BADGES + 1] = { {255, 255, 255}, {255, 0, 0}, {0, 60, 255}, {255, 150, 0}, {160, 0, 255} };
const Colour STATUS_COLOUR[4] = { {0, 0, 0}, {0, 255, 40}, {255, 140, 0}, {255, 0, 0} };
const char *STATUS_NAME[4] = { "none", "green", "yellow", "red" };

// ---------- State ----------
struct Mate { bool known; uint8_t status; unsigned long seen; };
Mate mates[MAX_BADGES + 1];
const uint8_t me = 1;
uint8_t myStatus = 0, target = 0, talker = 0, sosFrom = 0;
enum State { IDLE, TALKING, LISTENING };
State state = IDLE;
bool sosSending = false;
unsigned long lastTalkDown = 0, statusDown = 0, bothDown = 0, selectShown = 0, lastSos = 0, nextPacket = 0, fakeEnd = 0;
bool talkWasHeld = false, selectWasDown = false, statusActed = false;
int packets = 0;

Adafruit_NeoPixel leds(NUM_LEDS, LED_PIN, NEO_GRB + NEO_KHZ800);

const char *who(uint8_t t) { static char b[10]; if (!t) return "everyone"; snprintf(b, sizeof(b), "badge %u", t); return b; }
void beep(int f, int ms) { tone(BUZZER_PIN, f, ms); delay(ms + 10); }

// ---------- Fake radio (the real badge uses encrypted ESP-NOW here) ----------
void radioSend(const char *what, uint8_t to) { Serial.printf("TX %s to %s\n", what, who(to)); }

void fakeIncoming(String cmd) {
  cmd.trim(); cmd.toLowerCase();
  if (cmd.length() < 2) return;
  char k = cmd[0]; int n = cmd[1] - '0';
  if (n < 2 || n > MAX_BADGES) { Serial.println("Badges 2 to 4 only (you are badge 1)"); return; }
  mates[n].known = true; mates[n].seen = millis();
  if (k == 's' && cmd.length() >= 3) {
    const char *codes = "ngyr"; const char *p = strchr(codes, cmd[2]);
    if (p) { mates[n].status = p - codes; Serial.printf("RX badge %d status %s\n", n, STATUS_NAME[mates[n].status]); }
  } else if ((k == 'v' || k == 'd') && state != TALKING) {
    talker = n; state = LISTENING; fakeEnd = millis() + 2000;
    Serial.printf("RX voice from badge %d%s\n", n, k == 'd' ? " (direct call)" : "");
  } else if (k == 'o') {
    sosFrom = n; Serial.printf("RX SOS from badge %d\n", n);
  }
}

// ---------- Actions ----------
void nextTarget() {
  for (int k = 1; k <= MAX_BADGES + 1; k++) {
    uint8_t t = (target + k) % (MAX_BADGES + 1);
    if (t == 0 || (t != me && mates[t].known && millis() - mates[t].seen < GONE_AFTER)) { target = t; break; }
  }
  selectShown = millis();
  Serial.printf("Talk to: %s\n", who(target));
  for (int i = 0; i <= target; i++) { beep(1500, 40); delay(60); }
}

void nextStatus() {
  myStatus = (myStatus + 1) % 4;
  Serial.printf("Status: %s\n", STATUS_NAME[myStatus]);
  radioSend("status", 0);
}

void segment(int n, Colour c, float k) {
  for (int i = 0; i < 3; i++) leds.setPixelColor((n - 1) * 3 + i, leds.Color(c.r * k, c.g * k, c.b * k));
}

void showRing() {
  unsigned long now = millis();
  bool flash = (now / 250) % 2;
  if (sosFrom || sosSending) {
    Colour c = flash ? Colour{255, 0, 0} : BADGE_COLOUR[sosFrom ? sosFrom : me];
    leds.fill(leds.Color(c.r, c.g, c.b));
  } else if (state == TALKING) {
    Colour c = BADGE_COLOUR[target]; leds.fill(leds.Color(c.r, c.g, c.b));
  } else if (state == LISTENING) {
    Colour c = BADGE_COLOUR[talker]; float k = 0.55 + 0.45 * sin(now * 2 * PI / 400.0);
    leds.fill(leds.Color(c.r * k, c.g * k, c.b * k));
  } else if (now - selectShown < 2000) {
    Colour c = BADGE_COLOUR[target]; leds.fill(leds.Color(c.r * 0.3, c.g * 0.3, c.b * 0.3));
  } else {
    leds.clear();
    for (int n = 1; n <= MAX_BADGES; n++) {
      if (n == me) segment(n, STATUS_COLOUR[myStatus], 0.25);
      else if (mates[n].known && now - mates[n].seen < GONE_AFTER) segment(n, STATUS_COLOUR[mates[n].status], 0.25);
    }
  }
  leds.show();
}

void setup() {
  Serial.begin(115200);
  pinMode(TALK_PIN, INPUT_PULLUP);
  pinMode(SELECT_PIN, INPUT_PULLUP);
  pinMode(STATUS_PIN, INPUT_PULLUP);
  leds.begin();
  Serial.println("Badge 1 ready (online prototype). Type v2, d2, s2r or o3.");
  beep(1000, 80);
}

void loop() {
  unsigned long now = millis();
  if (Serial.available()) fakeIncoming(Serial.readStringUntil('\n'));
  bool talkDown = digitalRead(TALK_PIN) == LOW, selectDown = digitalRead(SELECT_PIN) == LOW;

  if (talkDown && selectDown) {
    if (!bothDown) bothDown = now;
    if (!sosSending && now - bothDown > SOS_MS) { sosSending = true; lastSos = 0; Serial.println("SOS sent. Type a2 to answer it as badge 2."); }
  } else bothDown = 0;
  if (sosSending && now - lastSos > 1000) { radioSend("SOS", 0); lastSos = now; beep(2000, 80); }
  if (sosSending && Serial.peek() == 'a') { Serial.readStringUntil('\n'); sosSending = false; Serial.println("SOS answered"); }

  if (sosFrom) {
    if ((now / 500) % 2) beep(1800, 60);
    if (talkDown && !selectDown) {
      radioSend("ACK", sosFrom); Serial.printf("Answered SOS from badge %u\n", sosFrom);
      sosFrom = 0;
      while (digitalRead(TALK_PIN) == LOW) delay(10);
    }
    showRing();
    return;
  }

  if (talkDown && !selectDown) lastTalkDown = now;
  bool talkHeld = now - lastTalkDown < 60;
  if (talkHeld && !talkWasHeld && state == IDLE) { state = TALKING; packets = 0; beep(1200, 60); Serial.printf("Talking to %s\n", who(target)); }
  if (!talkHeld && state == TALKING) { state = IDLE; beep(800, 60); Serial.printf("Over. %d voice packets sent.\n", packets); }
  talkWasHeld = talkHeld;
  if (state == TALKING && now >= nextPacket) { packets++; nextPacket = now + 25; if (packets % 40 == 0) radioSend("voice (1 s)", target); }

  if (!selectDown && selectWasDown && !talkDown && state == IDLE && !bothDown) nextTarget();
  selectWasDown = selectDown;

  if (digitalRead(STATUS_PIN) == LOW) {
    if (!statusDown) { statusDown = now; statusActed = false; }
    if (!statusActed && now - statusDown >= HOLD_MS) { statusActed = true; nextStatus(); }
  } else statusDown = 0;

  if (state == LISTENING && now > fakeEnd) { state = IDLE; talker = 0; beep(800, 60); Serial.println("Over."); }
  showRing();
  delay(5);
}
