// Scene jewels: a round bracelet and a droplet necklace. Each is one gem you press or hold.
// SCENE COLOUR (a STILL light): double press, then press to step through the colours. Leave it, and it's set.
// CHECK-IN (always a MOVING light): press the bracelet to ask "are you OK?". The necklace pulses blue and buzzes.
//   Necklace: press = I'm OK (pulsing green). Hold 1.5 s = NOT OK (flashing red), at any time, asked or not.
//   Bracelet: hold to clear a red or white light. Silence or a lost link blinks WHITE, never green.
// SETTINGS: hold the gem while you switch it on. It makes its own Wi-Fi with a page for your phone.
// Board: XIAO_ESP32C6, one in each jewel. Library: Adafruit NeoPixel. Online, one board plays BOTH jewels.
#define ONLINE_PROTOTYPE 1
#define NECKLACE 1                             // on real boards: 1 for the necklace, 0 for the bracelet
#include <WiFi.h>
#include <esp_now.h>
#include <Adafruit_NeoPixel.h>
#if !ONLINE_PROTOTYPE
#include <esp_wifi.h>
#include <WebServer.h>
#include <Preferences.h>
#endif

// ---------- Settings (the same on both jewels) ----------
const uint8_t PAIR_ID = 21;                    // your pair's own number, 0 to 255
enum Pattern { SLOW_PULSE, FLASH, DOUBLE_BLINK };
struct Answer { const char *name; uint8_t r, g, b; Pattern pattern; bool urgent; };
const Answer ANSWERS[2] = {
  { "I'M OK",   0, 200, 0, SLOW_PULSE, false }, // a press
  { "NOT OK", 255,   0, 0, FLASH,      true  }, // a hold. Urgent: keeps going until the bracelet clears it
};
enum { OK_ANSWER = 0, NOT_OK_ANSWER = 1 };
struct Scene { char name[25]; uint8_t r, g, b; bool on; };
const int NUM_SCENES = 5;
const int NOT_NOW = NUM_SCENES - 1;            // the last one is always there. "NOT OK" sets it too
struct Settings {                              // a starter set: change it from your phone, or here
  uint8_t version = 1, brightness = 25, waitSeconds = 30;   // brightness in %, and how long to wait for an answer
  Scene scenes[NUM_SCENES] = {
    { "Off",              0,   0,   0, true },
    { "Come and talk",    0, 255,   0, true },
    { "Ask me first",   255, 140,   0, true },
    { "What we agreed", 255,   0, 110, true },
    { "Not now",        255,   0,   0, true },
  };
} settings;
const char SETUP_PASSWORD[] = "";              // choose one, 8 letters or more. Settings stay locked without it
#define SAVE_BATTERY 0                         // 1 = listen a quarter of the time. Test your link again after changing it
const unsigned long DOUBLE_MS   = 400;         // a second press this soon makes a double press
const unsigned long CHOOSE_MS   = 3000;        // stop pressing for this long and the scene colour is set
const unsigned long GAP_MS      = 1000;        // dark for this long between a check-in and the scene colour
const unsigned long PRESS_MS    = 80;          // shorter than this is a knock, not a press
const unsigned long HOLD_MS     = 1500;        // this long is a hold
const unsigned long GUARD_MS    = 700;         // a press that starts this soon after a question can't mean "OK"
const unsigned long LINK_MS     = 5000;        // no receipt after this long: the link is down
const unsigned long QUESTION_MS = 300000;      // an answer can be given, for 5 minutes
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
  unsigned long downAt = 0, guardMs = GUARD_MS;
  bool wasChoosing = false;
  bool onePress = false; unsigned long upAt = 0;   // one press so far: is a second one coming?
  // The scene colour. It's this wearer's own, and it's never sent by radio
  int scene = 0;                               // starts off: a colour is only ever one you chose
  bool choosing = false; unsigned long choseAt = 0, checkInAt = 0;
  // Asking
  Asking asking = IDLE;
  uint16_t myQuestion = 0;
  uint16_t lastNotOk = 0;                      // so a repeated "NOT OK" only sets it off once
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
      b.guardMs = GUARD_MS;
      b.wasChoosing = b.choosing || b.onePress;   // were they in the middle of picking a colour?
      b.choosing = b.onePress = false;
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
  if (p.kind == ANSWER && !b.isNecklace && p.answer < 2) {
    bool notOk = p.answer == NOT_OK_ANSWER;
    // "NOT OK" always counts. "I'M OK" only counts for the question that's being asked now.
    if (!notOk && (b.myQuestion == 0 || p.question != b.myQuestion)) return;
    if (notOk ? p.question != b.lastNotOk : b.gotAnswer != OK_ANSWER) {   // new, not a repeat
      if (notOk) { b.lastNotOk = p.question; b.myQuestion = 0; }          // no "OK" can replace it: ask again
      b.gotAnswer = p.answer;
      b.asking = ANSWERED;
      b.choosing = b.onePress = false;
      b.answeredAt = b.nudgeAt = millis();
      if (notOk) buzz(b, 500, 150, 4); else buzz(b, 150, 0, 1);
      Serial.printf("%s: the answer is %s\n", b.name, ANSWERS[p.answer].name);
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

bool checkingIn(const Jewel &b) { return b.isNecklace ? b.replying != QUIET : b.asking != IDLE; }

int nextScene(int n) {                         // skips any that are switched off in the settings
  do n = (n + 1) % NUM_SCENES; while (!settings.scenes[n].on);
  return n;
}

void setScene(Jewel &b, int n) {
  b.scene = n;
  if (n == 0) buzz(b, 400, 0, 1); else buzz(b, 60, 120, n);          // count the ticks: you needn't look
  Serial.printf("%s: scene %s\n", b.name, settings.scenes[n].name);
}

void startChoosing(Jewel &b) {                 // the colour stays as it is until the next press
  b.choosing = true;
  b.choseAt = millis();
  buzz(b, 60, 60, 2);
  Serial.printf("%s: choosing a scene colour\n", b.name);
}

void pressed(Jewel &b) {
  if (b.choosing) { setScene(b, nextScene(b.scene)); b.choseAt = millis(); return; }
  if (!checkingIn(b)) {                        // one press or two? runTimers() decides if no second one comes
    if (b.onePress) { b.onePress = false; startChoosing(b); }
    else { b.onePress = true; b.upAt = millis(); }
    return;
  }
  if (b.isNecklace) {                          // only a waiting question can be answered "OK"
    bool waiting = b.replying == QUESTION || (b.replying == NOT_DELIVERED && b.myAnswer == OK_ANSWER);
    if (waiting && !b.tooSoon) answer(b, OK_ANSWER);
  } else if (b.asking == NO_ANSWER || b.asking == NO_LINK || (b.asking == ANSWERED && !warning(b))) {
    ask(b);                                    // never while NOT OK is flashing: that has to be cleared first
  }
}

void heldDown(Jewel &b) {                      // on the necklace, a hold ALWAYS means "not OK"
  b.choosing = b.onePress = false;
  if (b.isNecklace) {
    bool onItsWay = b.myAnswer == NOT_OK_ANSWER && (b.replying == REPLYING || b.replying == NOT_DELIVERED);
    if (onItsWay) return;
    bool recent = b.theirQuestion != 0 && millis() - b.questionAt < QUESTION_MS && (b.replying == QUESTION || b.myAnswer == OK_ANSWER);
    if (!recent) b.theirQuestion = random(1, 65536);                 // nobody asked: send it anyway, with its own number
    b.scene = NOT_NOW;                         // whatever the gem was inviting, it isn't now
    answer(b, NOT_OK_ANSWER);
  } else if (warning(b)) {
    b.asking = IDLE;
    b.buzzLeft = 0;
    Serial.printf("%s: cleared\n", b.name);
  } else if (b.asking == IDLE) {
    setScene(b, NOT_NOW);                      // the quick way to "not now"
  }
}

void readGem(Jewel &b) {
  bool down = digitalRead(b.buttonPin) == LOW;
  unsigned long now = millis();
  if (down && !b.down) {
    b.downAt = now;
    b.holdDone = false;
    b.tooSoon = b.replying == QUESTION && now - b.questionAt < b.guardMs;
    if (b.tooSoon && b.wasChoosing) b.guardMs = now - b.questionAt + 1000;   // still tapping: wait until they've stopped
  }
  if (down && !b.holdDone && now - b.downAt >= HOLD_MS) { b.holdDone = true; heldDown(b); }   // acts while you're still holding
  if (!down && b.down && !b.holdDone && now - b.downAt >= PRESS_MS) pressed(b);               // a press acts when you let go
  b.down = down;
}

// ---------- Timers: resend, give up, nudge ----------
void runTimers(int me) {
  Jewel &b = jewels[me];
  unsigned long now = millis();

  if (b.onePress && !b.down && now - b.upAt >= DOUBLE_MS) {            // no second press: it was a single one
    b.onePress = false;
    if (!b.isNecklace && b.asking == IDLE) ask(b);
  }
  if (b.choosing && !b.down && now - b.choseAt >= CHOOSE_MS) { b.choosing = false; Serial.printf("%s: scene set\n", b.name); }

  if (b.asking == SENDING && now - b.askSentAt >= RESEND_MS) { b.askSentAt = now; send(me, ASK, 0, b.myQuestion); }
  if (b.asking == SENDING && now - b.askedAt >= LINK_MS) {
    b.asking = NO_LINK; b.nudgeAt = now; buzz(b, 80, 80, 6);
    Serial.printf("%s: NO LINK. The question didn't get through. Go and look.\n", b.name);
  }
  if (b.asking == WAITING && now - b.askedAt >= settings.waitSeconds * 1000UL) {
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

uint32_t sceneColour(const Scene &s) {
  int p = settings.brightness;
  return lights.Color(s.r * p / 100, s.g * p / 100, s.b * p / 100);
}

void showLight(Jewel &b) {                      // the most important thing wins
  uint32_t c = 0;                              // dark or still means "nothing to report", never "OK"
  if (b.asking == ANSWERED && ANSWERS[b.gotAnswer].urgent) c = paintAnswer(b.gotAnswer);
  else if (b.asking == NO_ANSWER || b.asking == NO_LINK || b.replying == NOT_DELIVERED) c = paint(150, 150, 150, DOUBLE_BLINK);
  else if (b.replying == QUESTION) c = paint(0, 0, 200, SLOW_PULSE);
  else if (b.asking == ANSWERED) c = paintAnswer(b.gotAnswer);
  else if (b.asking == SENDING || b.asking == WAITING || b.replying == REPLYING) c = paint(90, 0, 110, SLOW_PULSE);
  else if (b.replying == DELIVERED) c = paintAnswer(b.myAnswer);
  if (checkingIn(b)) b.checkInAt = millis();
  // No check-in: this wearer's own scene colour, still and dim. The dark gap keeps the two apart
  else if (b.checkInAt == 0 || millis() - b.checkInAt >= GAP_MS) c = sceneColour(settings.scenes[b.scene]);
  lights.setPixelColor(b.lightIndex, c);
}

// ---------- Settings from your phone ----------
bool readColour(const char *text, Scene &s) {  // "#ff8800" from the page's colour picker
  if (text[0] != '#' || strlen(text) != 7) return false;
  char *end;
  long v = strtol(text + 1, &end, 16);
  if (*end != 0 || v <= 0) return false;       // black would look like "off"
  s.r = v >> 16; s.g = v >> 8 & 255; s.b = v & 255;
  return true;
}

void copyName(char *to, const char *from) {    // at most 24 bytes, no control characters, never half a letter
  int n = 0;
  for (; *from && n < 24; from++) if ((uint8_t)*from >= 32) to[n++] = *from;
  if ((*from & 0xC0) == 0x80) { while (n > 0 && (to[n - 1] & 0xC0) == 0x80) n--; if (n > 0) n--; }
  to[n] = 0;
}

bool settingsOk(const Settings &s) {
  return s.version == 1 && s.brightness >= 5 && s.brightness <= 60 && s.waitSeconds >= 10 && s.waitSeconds <= 120
         && s.scenes[0].on && s.scenes[NOT_NOW].on;
}

#if !ONLINE_PROTOTYPE
WebServer server(80);
bool setupMode = false;

const char PAGE[] PROGMEM = R"html(<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Jewel settings</title>
<style>body{font:17px system-ui,sans-serif;background:#0b0f17;color:#e5e7eb;max-width:30rem;margin:0 auto;padding:1rem}h1{font-size:1.4rem}fieldset{border:1px solid #334155;border-radius:12px;margin:0 0 .8rem;padding:.8rem;display:flex;gap:.7rem;align-items:center;flex-wrap:wrap}legend{color:#94a3b8;font-size:.9rem}input[type=text]{flex:1;min-width:9rem;font:inherit;padding:.6rem;border-radius:8px;border:1px solid #475569;background:#111827;color:inherit}input[type=color]{width:3.2rem;height:2.8rem;padding:0;border:0;background:none}input[type=checkbox]{width:1.5rem;height:1.5rem}label{display:block;margin:1rem 0}input[type=range]{width:100%}button{font:inherit;font-weight:700;width:100%;padding:.9rem;border:0;border-radius:12px;background:#38bdf8;color:#04121c}.hint{color:#94a3b8;font-size:.95rem}</style></head>
<body><h1 id="who">Jewel settings</h1><p class="hint">What each still colour means to you. Agree them with each other first. The number is how many ticks you feel when you choose it.</p>
<form id="f"><div id="list"></div><label>Scene brightness: <b id="bv"></b>%<input type="range" name="brightness" min="5" max="60"></label><label id="w">Wait this long for an answer: <b id="wv"></b> s<input type="range" name="wait" min="10" max="120" step="5"></label>
<button>Save and go back to normal</button></form><p class="hint" id="msg" role="status">Check-ins are off while this page is open. The other jewel will show "no link".</p>
<script>
const f = document.getElementById("f"), $ = (id) => document.getElementById(id);
const show = () => { $("bv").textContent = f.brightness.value; $("wv").textContent = f.wait.value; };
fetch("/settings").then((r) => r.json()).then((s) => {
  $("who").textContent = s.who + " settings";
  s.scenes.forEach((c, i) => {
    if (!i) return;
    const last = i === s.scenes.length - 1, box = document.createElement("fieldset");
    box.innerHTML = `<legend>${i}${last ? " · always on, and set by \"not OK\"" : ""}</legend><input type="checkbox" name="on${i}" aria-label="Use this colour"><input type="color" name="c${i}" aria-label="Colour"><input type="text" name="n${i}" maxlength="24" aria-label="What it means">`;
    $("list").append(box);
    f["on" + i].checked = c.on; f["on" + i].disabled = last; f["c" + i].value = c.colour; f["n" + i].value = c.name;
  });
  f.brightness.value = s.brightness; f.wait.value = s.wait; $("w").hidden = s.who !== "Bracelet"; show();
});
f.oninput = show;
f.onsubmit = async (e) => {
  e.preventDefault();
  let ok = false;
  try { ok = (await fetch("/save", { method: "POST", headers: { "X-Jewel": "1" }, body: new URLSearchParams(new FormData(f)) })).ok; } catch (x) {}
  $("msg").textContent = ok ? "Saved. The jewel is restarting, so check-ins are coming back on." : "That didn't save. Check every colour isn't black, and try again.";
};
</script></body></html>)html";

String quoted(const char *text) {
  String out = "\"";
  for (; *text; text++) { if (*text == '"' || *text == '\\') out += '\\'; out += *text; }
  return out + "\"";
}

void sendSettings() {
  String out = "{\"who\":" + quoted(jewels[0].name) + ",\"brightness\":" + settings.brightness + ",\"wait\":" + settings.waitSeconds + ",\"scenes\":[";
  for (int i = 0; i < NUM_SCENES; i++) {
    const Scene &s = settings.scenes[i];
    char colour[8];
    snprintf(colour, sizeof(colour), "#%02x%02x%02x", s.r, s.g, s.b);
    out += String(i ? "," : "") + "{\"name\":" + quoted(s.name) + ",\"colour\":\"" + colour + "\",\"on\":" + (s.on ? "true" : "false") + "}";
  }
  server.send(200, "application/json", out + "]}");
}

void saveSettings() {
  Settings s = settings;                       // change a copy, so one bad value changes nothing
  bool ok = server.header("X-Jewel") == "1";   // only the jewel's own page sends this
  for (int i = 1; i < NUM_SCENES; i++) {
    String n = String(i);
    ok = readColour(server.arg("c" + n).c_str(), s.scenes[i]) && ok;
    copyName(s.scenes[i].name, server.arg("n" + n).c_str());
    s.scenes[i].on = i == NOT_NOW || server.hasArg("on" + n);
  }
  s.brightness = constrain(server.arg("brightness").toInt(), 0, 255);
  s.waitSeconds = constrain(server.arg("wait").toInt(), 0, 255);
  if (!ok || !settingsOk(s)) { server.send(400, "text/plain", "Not saved"); return; }
  Preferences store;
  store.begin("jewel", false);
  ok = store.putBytes("settings", &s, sizeof(s)) == sizeof(s);
  store.end();
  server.send(ok ? 200 : 500, "text/plain", ok ? "Saved" : "Not saved");
  if (ok) { delay(500); ESP.restart(); }
}

void loadSettings() {
  Preferences store;
  Settings s;
  store.begin("jewel", false);
  if (store.getBytesLength("settings") == sizeof(s) && store.getBytes("settings", &s, sizeof(s)) == sizeof(s) && settingsOk(s)) settings = s;
  store.end();
}

void startSetup() {                            // its own Wi-Fi, with no internet. The check-in radio stays off
  setupMode = true;
  WiFi.softAP(String("Jewel setup ") + jewels[0].name, SETUP_PASSWORD);
  const char *keep[] = { "X-Jewel" };
  server.collectHeaders(keep, 1);
  server.on("/", HTTP_GET, []() { server.send_P(200, "text/html", PAGE); });
  server.on("/settings", HTTP_GET, sendSettings);
  server.on("/save", HTTP_POST, saveSettings);
  server.begin();
  Serial.println("Settings: join the jewel's Wi-Fi, then open http://192.168.4.1");
}

void runSetup() {                              // a slow rainbow: nothing else looks like it
  server.handleClient();
  lights.setPixelColor(0, lights.ColorHSV(millis() * 8 % 65536, 255, 120));
  lights.show();
  if (millis() > 600000) ESP.restart();        // forgotten after 10 minutes? back to normal
  delay(5);
}
#endif

// ---------- Start and repeat ----------
void startRadio() {
#if !ONLINE_PROTOTYPE
  inbox = xQueueCreate(16, sizeof(Packet));
  WiFi.mode(WIFI_STA);
  esp_wifi_set_ps(SAVE_BATTERY ? WIFI_PS_MIN_MODEM : WIFI_PS_NONE);   // NONE keeps the receiver on all the time
  esp_wifi_set_channel(1, WIFI_SECOND_CHAN_NONE);
  if (esp_now_init() != ESP_OK) Serial.println("Radio failed to start");
#if SAVE_BATTERY
  esp_wifi_connectionless_module_set_wake_interval(200);              // every 200 ms...
  esp_now_set_wake_window(50);                                        // ...listen for 50 ms. Resending finds the gap
#endif
  esp_now_peer_info_t peer = {};
  memset(peer.peer_addr, 0xFF, 6);
  esp_now_add_peer(&peer);
  esp_now_register_recv_cb(onRadio);
#endif
}

void setup() {
  Serial.begin(115200);
  lights.begin();
  lights.setBrightness(60);
  for (int n = 0; n < NUM_JEWELS; n++) {
    pinMode(jewels[n].buttonPin, INPUT_PULLUP);
    pinMode(jewels[n].motorPin, OUTPUT);
    digitalWrite(jewels[n].motorPin, LOW);
  }
#if ONLINE_PROTOTYPE
  pinMode(LINK_PIN, INPUT_PULLUP);
#else
  setCpuFrequencyMhz(80);                      // slower is plenty, and saves battery
  loadSettings();
  delay(50);
  if (digitalRead(jewels[0].buttonPin) == LOW) {                      // switched on with the gem held down
    if (strlen(SETUP_PASSWORD) >= 8) { startSetup(); return; }
    Serial.println("Settings are locked: choose a SETUP_PASSWORD of 8 letters or more");
  }
#endif
  startRadio();
  Serial.println("Ready.");
}

void loop() {
#if !ONLINE_PROTOTYPE
  if (setupMode) { runSetup(); return; }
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
