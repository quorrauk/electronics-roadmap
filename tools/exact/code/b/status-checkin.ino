// Status Band check-in: a Status Band that can also ask another band "are you OK?" by radio.
// Hold ASK: the other band glows blue and buzzes. Its wearer holds green, yellow or red to answer, and the
// answer shows on yours. Silence or a lost link shows WHITE double blinks: it can never look like "I'm OK".
// Board: ESP32-C6 Super Mini, one per band, the same program on both. Library: Adafruit NeoPixel.
// Online there's one board, so it plays BOTH: a bracelet that asks and a necklace that answers.
#define ONLINE_PROTOTYPE 1
#include <WiFi.h>
#include <esp_now.h>
#include <Adafruit_NeoPixel.h>
#if !ONLINE_PROTOTYPE
#include <esp_wifi.h>
#endif

// ---------- Settings (the same on both bands) ----------
const uint8_t PAIR_ID = 21;                    // your pair's own number, 0 to 255
enum Pattern { STEADY, SLOW_PULSE, FLASH, DOUBLE_BLINK };
struct Answer { const char *name; uint8_t r, g, b; Pattern pattern; bool urgent; };
const Answer ANSWERS[3] = {                    // what the green, yellow and red buttons answer
  { "I'M OK",          0, 160,  0, STEADY,     false },
  { "COME OVER",     170,  90,  0, SLOW_PULSE, false },
  { "NOT OK",        255,   0,  0, FLASH,      true  },   // urgent: keeps going until you clear it
};
const unsigned long HOLD_MS     = 600;         // how long counts as a deliberate press
const unsigned long LINK_MS     = 5000;        // no receipt after this long: the link is down
const unsigned long ANSWER_MS   = 30000;       // no answer after this long: say so
const unsigned long QUESTION_MS = 300000;      // a question can still be answered for 5 minutes
const unsigned long SHOW_MS     = 10000;       // an ordinary answer fades away: old news isn't news
const unsigned long RESEND_MS   = 250;
const unsigned long NUDGE_MS    = 5000;        // buzz again this often

// ---------- One band ----------
enum Kind : uint8_t { ASK = 1, GOT_ASK, ANSWER, GOT_ANSWER };
struct Packet { uint8_t magic, pair, kind, answer; uint16_t question; };
enum Asking { IDLE, SENDING, WAITING, ANSWERED, NO_ANSWER, NO_LINK };
enum Replying { QUIET, QUESTION, REPLYING, DELIVERED, NOT_DELIVERED };

struct Band {
  const char *name;
  int buttonPin[4];                            // green, yellow, red, ASK (-1 = not fitted)
  int statusPin[3];                            // the three status LEDs
  int motorPin, lightIndex;
  // The Status Band part
  int status = -1;
  unsigned long downSince[4] = { 0, 0, 0, 0 };
  bool acted[4] = { false, false, false, false };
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
Band bands[2] = {
  { "Bracelet", { -1, -1, -1, 18 }, { -1, -1, -1 }, 20, 0 },
  { "Necklace", { 0, 1, 2, -1 },    { 3, 6, 7 },    21, 1 },
};
const int NUM_BANDS = 2;
const int LINK_PIN = 22;                       // the LINK switch: pretend the radio can't get through
#else
Band bands[1] = { { "This band", { 0, 1, 2, 18 }, { 3, 6, 7 }, 20, 0 } };
const int NUM_BANDS = 1;
#endif
const char *STATUS_NAMES[3] = { "GREEN", "YELLOW", "RED" };
Adafruit_NeoPixel lights(NUM_BANDS, 19, NEO_GRB + NEO_KHZ800);   // the check-in light

// ---------- Buzzing without stopping the program ----------
void buzz(Band &b, int onMs, int offMs, int times) { b.buzzOn = onMs; b.buzzOff = offMs; b.buzzLeft = times; b.buzzAt = millis(); }

void runMotor(Band &b) {
  bool on = false;
  if (b.buzzLeft > 0) {
    unsigned long t = millis() - b.buzzAt;
    on = t < b.buzzOn;
    if (t >= b.buzzOn + b.buzzOff) { b.buzzLeft--; b.buzzAt = millis(); }
  }
  digitalWrite(b.motorPin, on ? HIGH : LOW);
}

// ---------- Radio ----------
void receive(Band &b, const Packet &p);

void send(int from, Kind kind, uint8_t answer, uint16_t question) {
  Packet p = { 0xC4, PAIR_ID, kind, answer, question };
#if ONLINE_PROTOTYPE
  if (digitalRead(LINK_PIN) == HIGH) receive(bands[1 - from], p);   // straight to the other band
#else
  const uint8_t everyone[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };
  esp_now_send(everyone, (uint8_t *)&p, sizeof(p));
#endif
}

void receive(Band &b, const Packet &p) {
  int me = &b - bands;
  if (p.kind == ASK) {
    if (p.question != b.theirQuestion) {       // a new question, not a repeat of the last one
      b.theirQuestion = p.question;
      b.questionAt = b.nudgeAt = millis();
      for (int i = 0; i < 3; i++) b.acted[i] = b.downSince[i] != 0;   // a button already held isn't an answer: press again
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
  if (p.kind == ANSWER && b.myQuestion != 0 && p.question == b.myQuestion && p.answer < 3) {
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

// ---------- Buttons ----------
void showStatus(Band &b, int c) {
  b.status = c;
  for (int i = 0; i < 3; i++) if (b.statusPin[i] >= 0) digitalWrite(b.statusPin[i], i == c ? HIGH : LOW);
  Serial.printf("%s: status %s\n", b.name, c < 0 ? "OFF" : STATUS_NAMES[c]);
}

void held(int me, int button) {
  Band &b = bands[me];
  unsigned long now = millis();
  if (button == 3) {                           // ASK, or clear a warning that's still showing
    bool warning = b.asking == NO_ANSWER || b.asking == NO_LINK || (b.asking == ANSWERED && ANSWERS[b.gotAnswer].urgent);
    if (warning) { b.asking = IDLE; b.buzzLeft = 0; Serial.printf("%s: cleared\n", b.name); return; }
    b.myQuestion = random(1, 65536);           // a fresh number, so an old answer can't match it
    b.gotAnswer = -1;
    b.asking = SENDING;
    b.askedAt = now;
    b.askSentAt = now - RESEND_MS;             // send straight away
    buzz(b, 60, 0, 1);
    Serial.printf("%s: asking ARE YOU OK?\n", b.name);
    return;
  }
  bool canAnswer = b.replying == QUESTION || b.replying == REPLYING || b.replying == NOT_DELIVERED;
  if (canAnswer) {
    b.myAnswer = button;
    b.replying = REPLYING;
    b.repliedAt = now;
    b.replySentAt = now - RESEND_MS;
    buzz(b, 60, 0, 1);
    Serial.printf("%s: answering %s\n", b.name, ANSWERS[button].name);
  } else {
    showStatus(b, b.status == button ? -1 : button);   // no question: the plain Status Band
  }
}

void readButtons(int me) {
  Band &b = bands[me];
  for (int i = 0; i < 4; i++) {
    if (b.buttonPin[i] < 0) continue;
    if (digitalRead(b.buttonPin[i]) == HIGH) { b.downSince[i] = 0; b.acted[i] = false; continue; }
    if (b.downSince[i] == 0) b.downSince[i] = millis();
    if (!b.acted[i] && millis() - b.downSince[i] >= HOLD_MS) { b.acted[i] = true; held(me, i); }
  }
}

// ---------- Timers: resend, give up, nudge ----------
void runTimers(int me) {
  Band &b = bands[me];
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
  if (b.replying == DELIVERED && now - b.repliedAt >= 2000) b.replying = QUIET;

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

void showLight(Band &b) {                      // the most important thing wins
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
  for (int n = 0; n < NUM_BANDS; n++) {
    Band &b = bands[n];
    for (int i = 0; i < 4; i++) if (b.buttonPin[i] >= 0) pinMode(b.buttonPin[i], INPUT_PULLUP);
    for (int i = 0; i < 3; i++) if (b.statusPin[i] >= 0) pinMode(b.statusPin[i], OUTPUT);
    pinMode(b.motorPin, OUTPUT);
    digitalWrite(b.motorPin, LOW);
  }
  Serial.println("Ready. Hold ASK to ask. Hold green, yellow or red to answer.");
}

void loop() {
#if !ONLINE_PROTOTYPE
  Packet p;
  while (xQueueReceive(inbox, &p, 0) == pdTRUE) receive(bands[0], p);
#endif
  for (int n = 0; n < NUM_BANDS; n++) {
    readButtons(n);
    runTimers(n);
    showLight(bands[n]);
    runMotor(bands[n]);
  }
  static unsigned long drawnAt = 0;
  if (millis() - drawnAt >= 20) { drawnAt = millis(); lights.show(); }
  delay(5);
}
