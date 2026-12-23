// Check-in jewels: a bracelet that can ask a necklace "are you OK?" by radio. Each is one gem you press or hold.
// BRACELET: press to ask. Hold to clear a red or white light.
// NECKLACE: it glows blue and buzzes when asked. Press = I'm OK (green). Hold 1.5 s = NOT OK (flashing red).
// Silence or a lost link shows WHITE double blinks: it can never look like "I'm OK".
// Board: XIAO_ESP32C6, one in each jewel. Library: Adafruit NeoPixel. Online, one board plays BOTH jewels.
#define ONLINE_PROTOTYPE 1
#define NECKLACE 1                             // on real boards: 1 for the necklace, 0 for the bracelet
#include <WiFi.h>
#include <esp_now.h>
#include <Adafruit_NeoPixel.h>
#if !ONLINE_PROTOTYPE
#include <esp_wifi.h>
#endif

// ---------- Settings (the same on both jewels) ----------
const uint8_t PAIR_ID = 21;                    // your pair's own number, 0 to 255
enum Pattern { STEADY, SLOW_PULSE, FLASH, DOUBLE_BLINK };
struct Answer { const char *name; uint8_t r, g, b; Pattern pattern; bool urgent; };
const Answer ANSWERS[2] = {
  { "I'M OK",   0, 160, 0, STEADY, false },    // a press
  { "NOT OK", 255,   0, 0, FLASH,  true  },    // a hold. Urgent: keeps going until the bracelet clears it
};
enum { OK_ANSWER = 0, NOT_OK_ANSWER = 1 };
const unsigned long PRESS_MS    = 80;          // shorter than this is a knock, not a press
const unsigned long HOLD_MS     = 1500;        // this long is a hold
const unsigned long GUARD_MS    = 700;         // a press that starts this soon after a question can't mean "OK"
const unsigned long LINK_MS     = 5000;        // no receipt after this long: the link is down
const unsigned long ANSWER_MS   = 30000;       // no answer after this long: say so
const unsigned long QUESTION_MS = 300000;      // an answer can be given, or changed to NOT OK, for 5 minutes
const unsigned long SHOW_MS     = 10000;       // an ordinary answer fades away: old news isn't news
const unsigned long CONFIRM_MS  = 5000;        // the necklace shows the answer it gave
const unsigned long RESEND_MS   = 250;
const unsigned long NUDGE_MS    = 5000;        // buzz again this often

// ---------- One jewel ----------
enum Kind : uint8_t { ASK = 1, GOT_ASK, ANSWER, GOT_ANSWER };
struct Packet { uint8_t magic, pair, kind, answer; uint16_t question; };
enum Asking { IDLE, SENDING, WAITING, ANSWERED, NO_ANSWER, NO_LINK };
enum Replying { QUIET, QUESTION, REPLYING, DELIVERED, NOT_DELIVERED };

struct Jewel {
  const char *name;
  bool isNecklace;
  int buttonPin, motorPin, lightIndex;
  // The hidden button
  bool down = false, holdDone = false, tooSoon = false;
  unsigned long downAt = 0;
  // Asking
  Asking asking = IDLE;
  uint16_t myQuestion = 0;
  int gotAnswer = -1;                          // the last answer to myQuestion (-1 = none yet)
  unsigned long askedAt = 0, askSentAt = 0, answeredAt = 0;
  // Replying
  Replying replying = QUIET;
  uint16_t theirQuestion = 0;
  int myAnswer = -1;
  unsigned long questionAt = 0, repliedAt = 0, replySentAt = 0;
  // Buzzing
  int buzzLeft = 0; unsigned long buzzOn = 0, buzzOff = 0, buzzAt = 0, nudgeAt = 0;
};
#if ONLINE_PROTOTYPE
Jewel jewels[2] = { { "Bracelet", false, 18, 20, 0 }, { "Necklace", true, 0, 21, 1 } };
const int NUM_JEWELS = 2;
const int LINK_PIN = 22;                       // the LINK switch: pretend the radio can't get through
#else
Jewel jewels[1] = { { NECKLACE ? "Necklace" : "Bracelet", NECKLACE, D0, D9, 0 } };
const int NUM_JEWELS = 1;
#endif
Adafruit_NeoPixel lights(NUM_JEWELS, 19, NEO_GRB + NEO_KHZ800);   // the light in the gem: GPIO 19, marked D8

// ---------- Buzzing without stopping the program ----------
void buzz(Jewel &b, int onMs, int offMs, int times) { b.buzzOn = onMs; b.buzzOff = offMs; b.buzzLeft = times; b.buzzAt = millis(); }

void runMotor(Jewel &b) {
  bool on = false;
  if (b.buzzLeft > 0) {
    unsigned long t = millis() - b.buzzAt;
    on = t < b.buzzOn;
    if (t >= b.buzzOn + b.buzzOff) { b.buzzLeft--; b.buzzAt = millis(); }
  }
  digitalWrite(b.motorPin, on ? HIGH : LOW);
}

// ---------- Radio ----------
void receive(Jewel &b, const Packet &p);

void send(int from, Kind kind, uint8_t answer, uint16_t question) {
  Packet p = { 0xC4, PAIR_ID, kind, answer, question };
#if ONLINE_PROTOTYPE
  if (digitalRead(LINK_PIN) == HIGH) receive(jewels[1 - from], p);   // straight to the other jewel
#else
  const uint8_t everyone[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };
  esp_now_send(everyone, (uint8_t *)&p, sizeof(p));
#endif
}

void receive(Jewel &b, const Packet &p) {
  int me = &b - jewels;
  if (p.kind == ASK && b.isNecklace) {
    if (p.question != b.theirQuestion) {       // a new question, not a repeat of the last one
      b.theirQuestion = p.question;
      b.questionAt = b.nudgeAt = millis();
      if (b.down) { b.downAt = millis(); b.holdDone = false; b.tooSoon = true; }   // already pressed: that isn't an "OK"
      bool stillNotOk = (b.replying == REPLYING || b.replying == NOT_DELIVERED) && ANSWERS[b.myAnswer].urgent;
      if (stillNotOk) { b.replying = REPLYING; b.repliedAt = millis(); }   // "NOT OK" was still on its way: it answers this one too
      else { b.replying = QUESTION; buzz(b, 250, 250, 2); }
      Serial.printf("%s: asked ARE YOU OK?\n", b.name);
    }
    send(me, GOT_ASK, 0, p.question);
  }
  if (p.kind == GOT_ASK && p.question == b.myQuestion && b.asking == SENDING) {
    b.asking = WAITING;
    Serial.printf("%s: the question arrived, waiting for an answer\n", b.name);
  }
  if (p.kind == ANSWER && b.myQuestion != 0 && p.question == b.myQuestion && p.answer < 2) {
    if (p.answer != b.gotAnswer) {             // new, not a repeat
      b.gotAnswer = p.answer;
      b.asking = ANSWERED;
      b.answeredAt = b.nudgeAt = millis();
      const Answer &a = ANSWERS[p.answer];
      if (a.urgent) buzz(b, 500, 150, 4); else buzz(b, 150, 150, p.answer + 1);
      Serial.printf("%s: the answer is %s\n", b.name, a.name);
    }
    send(me, GOT_ANSWER, p.answer, p.question);
  }
  if (p.kind == GOT_ANSWER && p.question == b.theirQuestion && p.answer == b.myAnswer && (b.replying == REPLYING || b.replying == NOT_DELIVERED)) {
    b.replying = DELIVERED;
    b.repliedAt = millis();
    Serial.printf("%s: your answer arrived\n", b.name);
  }
}

#if !ONLINE_PROTOTYPE
QueueHandle_t inbox;                           // the radio task drops packets here, loop() picks them up
void onRadio(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
  Packet p;
  if (len != sizeof(p)) return;
  memcpy(&p, data, sizeof(p));
  if (p.magic == 0xC4 && p.pair == PAIR_ID) xQueueSend(inbox, &p, 0);
}
#endif

// ---------- The gem: press or hold ----------
bool warning(const Jewel &b) {
  return b.asking == NO_ANSWER || b.asking == NO_LINK || (b.asking == ANSWERED && ANSWERS[b.gotAnswer].urgent);
}

void ask(Jewel &b) {
  b.myQuestion = random(1, 65536);             // a fresh number, so an old answer can't match it
  b.gotAnswer = -1;
  b.asking = SENDING;
  b.askedAt = millis();
  b.askSentAt = millis() - RESEND_MS;          // send straight away
  buzz(b, 60, 0, 1);
  Serial.printf("%s: asking ARE YOU OK?\n", b.name);
}

void answer(Jewel &b, int a) {
  b.myAnswer = a;
  b.replying = REPLYING;
  b.repliedAt = millis();
  b.replySentAt = millis() - RESEND_MS;
  if (a == OK_ANSWER) buzz(b, 60, 0, 1); else buzz(b, 600, 0, 1);   // you can feel which one you gave
  Serial.printf("%s: answering %s\n", b.name, ANSWERS[a].name);
}

void pressed(Jewel &b) {
  if (b.isNecklace) {                          // only a waiting question can be answered "OK"
    bool waiting = b.replying == QUESTION || (b.replying == NOT_DELIVERED && b.myAnswer == OK_ANSWER);
    if (waiting && !b.tooSoon) answer(b, OK_ANSWER);
  } else if (b.asking == IDLE || b.asking == NO_ANSWER || b.asking == NO_LINK || (b.asking == ANSWERED && !warning(b))) {
    ask(b);                                    // never while NOT OK is flashing: that has to be cleared first
  }
}

void heldDown(Jewel &b) {
  if (b.isNecklace) {                          // also changes an "OK" you gave by mistake
    bool recent = b.theirQuestion != 0 && millis() - b.questionAt < QUESTION_MS;
    if (recent && !(b.myAnswer == NOT_OK_ANSWER && b.replying != QUESTION)) answer(b, NOT_OK_ANSWER);
  } else if (warning(b)) {
    b.asking = IDLE;
    b.buzzLeft = 0;
    Serial.printf("%s: cleared\n", b.name);
  }
}

void readGem(Jewel &b) {
  bool down = digitalRead(b.buttonPin) == LOW;
  unsigned long now = millis();
  if (down && !b.down) {
    b.downAt = now;
    b.holdDone = false;
    b.tooSoon = b.replying == QUESTION && now - b.questionAt < GUARD_MS;
  }
  if (down && !b.holdDone && now - b.downAt >= HOLD_MS) { b.holdDone = true; heldDown(b); }   // acts while you're still holding
  if (!down && b.down && !b.holdDone && now - b.downAt >= PRESS_MS) pressed(b);               // a press acts when you let go
  b.down = down;
}

// ---------- Timers: resend, give up, nudge ----------
void runTimers(int me) {
  Jewel &b = jewels[me];
  unsigned long now = millis();

  if (b.asking == SENDING && now - b.askSentAt >= RESEND_MS) { b.askSentAt = now; send(me, ASK, 0, b.myQuestion); }
  if (b.asking == SENDING && now - b.askedAt >= LINK_MS) {
    b.asking = NO_LINK; b.nudgeAt = now; buzz(b, 80, 80, 6);
    Serial.printf("%s: NO LINK. The question didn't get through. Go and look.\n", b.name);
  }
  if (b.asking == WAITING && now - b.askedAt >= ANSWER_MS) {
    b.asking = NO_ANSWER; b.nudgeAt = now; buzz(b, 80, 80, 6);
    Serial.printf("%s: NO ANSWER. Go and look.\n", b.name);
  }
  bool urgent = b.asking == ANSWERED && ANSWERS[b.gotAnswer].urgent;
  if (b.asking == ANSWERED && !urgent && now - b.answeredAt >= SHOW_MS) b.asking = IDLE;

  if (b.replying == QUESTION && now - b.questionAt >= QUESTION_MS) b.replying = QUIET;
  // An ordinary answer is only sent while it's fresh. An urgent one never gives up.
  bool keepSending = b.replying == REPLYING || (b.replying == NOT_DELIVERED && ANSWERS[b.myAnswer].urgent);
  if (keepSending && now - b.replySentAt >= RESEND_MS) { b.replySentAt = now; send(me, ANSWER, b.myAnswer, b.theirQuestion); }
  if (b.replying == REPLYING && now - b.repliedAt >= LINK_MS) {
    b.replying = NOT_DELIVERED; b.nudgeAt = now; buzz(b, 80, 80, 6);
    Serial.printf("%s: NO LINK. Your answer hasn't arrived.\n", b.name);
  }
  if (b.replying == NOT_DELIVERED && !ANSWERS[b.myAnswer].urgent && now - b.repliedAt >= QUESTION_MS) b.replying = QUIET;
  if (b.replying == DELIVERED && now - b.repliedAt >= CONFIRM_MS) b.replying = QUIET;

  bool nag = urgent || b.asking == NO_ANSWER || b.asking == NO_LINK || b.replying == QUESTION || b.replying == NOT_DELIVERED;
  if (nag && now - b.nudgeAt >= NUDGE_MS) { b.nudgeAt = now; if (urgent) buzz(b, 500, 150, 4); else buzz(b, 250, 250, 2); }
}

// ---------- The check-in light ----------
uint32_t paint(uint8_t r, uint8_t g, uint8_t b, Pattern pattern) {
  unsigned long t = millis();
  float level = 1;
  if (pattern == SLOW_PULSE)   level = 0.15 + 0.85 * abs((int)(t % 2000) - 1000) / 1000.0;
  if (pattern == FLASH)        level = t % 400 < 200 ? 1 : 0;
  if (pattern == DOUBLE_BLINK) { int p = t % 1200; level = p < 120 || (p >= 240 && p < 360) ? 1 : 0; }
  return lights.Color(r * level, g * level, b * level);
}
uint32_t paintAnswer(int i) { return paint(ANSWERS[i].r, ANSWERS[i].g, ANSWERS[i].b, ANSWERS[i].pattern); }

void showLight(Jewel &b) {                      // the most important thing wins
  uint32_t c = 0;                              // dark means "nothing to report", never "OK"
  if (b.asking == ANSWERED && ANSWERS[b.gotAnswer].urgent) c = paintAnswer(b.gotAnswer);
  else if (b.asking == NO_ANSWER || b.asking == NO_LINK || b.replying == NOT_DELIVERED) c = paint(150, 150, 150, DOUBLE_BLINK);
  else if (b.replying == QUESTION) c = paint(0, 0, 200, SLOW_PULSE);
  else if (b.asking == ANSWERED) c = paintAnswer(b.gotAnswer);
  else if (b.asking == SENDING || b.asking == WAITING || b.replying == REPLYING) c = paint(90, 0, 110, SLOW_PULSE);
  else if (b.replying == DELIVERED) c = paintAnswer(b.myAnswer);
  lights.setPixelColor(b.lightIndex, c);
}

// ---------- Start and repeat ----------
void setup() {
  Serial.begin(115200);
#if ONLINE_PROTOTYPE
  pinMode(LINK_PIN, INPUT_PULLUP);
#else
  setCpuFrequencyMhz(80);                      // slower is plenty, and saves battery
  inbox = xQueueCreate(16, sizeof(Packet));
  WiFi.mode(WIFI_STA);
  esp_wifi_set_ps(WIFI_PS_NONE);               // keep the receiver on, so a question is heard at once
  esp_wifi_set_channel(1, WIFI_SECOND_CHAN_NONE);
  if (esp_now_init() != ESP_OK) Serial.println("Radio failed to start");
  esp_now_peer_info_t peer = {};
  memset(peer.peer_addr, 0xFF, 6);
  esp_now_add_peer(&peer);
  esp_now_register_recv_cb(onRadio);
#endif
  lights.begin();
  lights.setBrightness(60);
  for (int n = 0; n < NUM_JEWELS; n++) {
    Jewel &b = jewels[n];
    pinMode(b.buttonPin, INPUT_PULLUP);
    pinMode(b.motorPin, OUTPUT);
    digitalWrite(b.motorPin, LOW);
  }
  Serial.println("Ready.");
}

void loop() {
#if !ONLINE_PROTOTYPE
  Packet p;
  while (xQueueReceive(inbox, &p, 0) == pdTRUE) receive(jewels[0], p);
#endif
  for (int n = 0; n < NUM_JEWELS; n++) {
    readGem(jewels[n]);
    runTimers(n);
    showLight(jewels[n]);
    runMotor(jewels[n]);
  }
  static unsigned long drawnAt = 0;
  if (millis() - drawnAt >= 20) { drawnAt = millis(); lights.show(); }
  delay(5);
}
