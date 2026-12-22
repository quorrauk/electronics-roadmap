// Team emblem communicator: REAL BADGE
// Board: Seeed XIAO ESP32-S3 Sense (Arduino board: "XIAO_ESP32S3"), ESP32 core 3.x
// Libraries: Adafruit NeoPixel (everything else comes with the ESP32 core)
// Make 2 to 4 badges. Every badge runs exactly this code; each is given its own
// number (1-4) and the team PIN once, in pairing mode.
//
//   Hold the emblem ............ talk (to everyone, or to the one badge you chose)
//   Select, short press ........ choose who you talk to: everyone, or one badge
//   Status, hold 0.6 s ......... your status: green, yellow, red, then none
//   Emblem + Select for 3 s .... SOS to every badge, until someone answers
//   Hold Select at power-up .... pairing mode (type the PIN in the Serial Monitor)
#include <WiFi.h>
#include <esp_now.h>
#include <esp_wifi.h>
#include <ESP_I2S.h>
#include <Adafruit_NeoPixel.h>
#include <Preferences.h>
#include "mbedtls/sha256.h"

// ---------- Pins ----------
const int TALK_PIN   = D0;   // button behind the emblem: hold to talk
const int SELECT_PIN = D1;   // choose who to talk to
const int LED_PIN    = D2;   // 12-LED ring round the emblem
const int STATUS_PIN = D3;   // your status colour
const int I2S_LRC    = D4;   // to MAX98357A LRC
const int I2S_BCLK   = D5;   // to MAX98357A BCLK
const int I2S_DOUT   = D6;   // to MAX98357A DIN
const int AMP_SD_PIN = D7;   // amplifier on/off (mute)
const int MIC_CLK    = 42;   // built-in microphone on the Sense board
const int MIC_DATA   = 41;

// ---------- Settings ----------
const int NUM_LEDS = 12;
const int MAX_BADGES = 4;          // badge numbers 1-4, three LEDs of the ring each
const uint8_t RADIO_CHANNEL = 1;   // every badge must use the same channel (1-13)
const int MIC_GAIN = 4;            // raise if teammates hear you quietly
const int VOLUME   = 64;           // speaker volume, 1-256
const unsigned long HOLD_MS = 600, SOS_MS = 3000, HELLO_EVERY = 4000, GONE_AFTER = 15000;

struct Colour { uint8_t r, g, b; };
const Colour BADGE_COLOUR[MAX_BADGES + 1] = { {255, 255, 255}, {255, 0, 0}, {0, 60, 255}, {255, 150, 0}, {160, 0, 255} };  // 0 = everyone
const Colour STATUS_COLOUR[4] = { {0, 0, 0}, {0, 255, 40}, {255, 140, 0}, {255, 0, 0} };  // none, green, yellow, red
const char *STATUS_NAME[4] = { "none", "green", "yellow", "red" };

// ---------- Packets ----------
const uint8_t MAGIC = 0xB8;
enum Kind : uint8_t { HELLO = 1, VOICE = 2, SOS = 3, ACK = 4 };
const int SAMPLE_RATE = 8000;      // 8,000 sound samples a second: phone quality
const int SAMPLES = 200;           // per voice packet = 25 ms
struct __attribute__((packed)) Header { uint8_t magic, kind, from, to, seq; };
struct __attribute__((packed)) Hello { Header h; uint8_t team[4], status; };
struct __attribute__((packed)) Voice { Header h; int8_t audio[SAMPLES]; };

// ---------- Objects and state ----------
Adafruit_NeoPixel leds(NUM_LEDS, LED_PIN, NEO_GRB + NEO_KHZ800);
Preferences prefs;
I2SClass mic, speaker;
QueueHandle_t rxQueue;
const uint8_t BROADCAST[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };

struct Mate { bool known; uint8_t mac[6]; uint8_t status; unsigned long seen; };
Mate mates[MAX_BADGES + 1];
uint8_t me = 1, myStatus = 0, target = 0, seq = 0, teamTag[4], pmk[16], lmk[16];

enum State { IDLE, TALKING, LISTENING };
volatile State state = IDLE;
volatile uint8_t talker = 0;              // who we're hearing
volatile uint8_t sosFrom = 0;             // a teammate's SOS we haven't answered
bool sosSending = false;
volatile bool sosAnswered = false;
unsigned long lastTalkDown = 0, lastRx = 0, lastHello = 0, statusDown = 0, bothDown = 0, selectShown = 0, lastSos = 0;
bool talkWasHeld = false, selectWasDown = false, statusActed = false;

// ---------- Keys from the team PIN ----------
// The PIN never goes over the air. Each badge works out the same keys from it:
// a 4-byte team tag (so badges find each other) and two 16-byte encryption keys.
void keysFromPin(const String &pin) {
  uint8_t out[32];
  String a = "team-tag:" + pin, b = "team-key:" + pin;
  mbedtls_sha256((const uint8_t *)a.c_str(), a.length(), out, 0);
  memcpy(teamTag, out, 4);
  mbedtls_sha256((const uint8_t *)b.c_str(), b.length(), out, 0);
  memcpy(pmk, out, 16);
  memcpy(lmk, out + 16, 16);
}

void addMate(uint8_t n, const uint8_t *mac) {
  if (n < 1 || n > MAX_BADGES || n == me) return;
  if (!mates[n].known || memcmp(mates[n].mac, mac, 6) != 0) {
    if (mates[n].known) esp_now_del_peer(mates[n].mac);
    esp_now_peer_info_t peer = {};
    memcpy(peer.peer_addr, mac, 6);
    peer.channel = RADIO_CHANNEL;
    peer.encrypt = true;                       // everything but HELLO is encrypted
    memcpy(peer.lmk, lmk, 16);
    if (esp_now_add_peer(&peer) == ESP_OK) {
      memcpy(mates[n].mac, mac, 6);
      mates[n].known = true;
      Serial.printf("Found badge %u\n", n);
    }
  }
}

bool fromMate(const uint8_t *mac, uint8_t n) {
  return n >= 1 && n <= MAX_BADGES && mates[n].known && memcmp(mates[n].mac, mac, 6) == 0;
}

// Send to one badge, or to every badge we know (to = 0)
void sendTo(uint8_t to, const void *data, size_t len) {
  for (int n = 1; n <= MAX_BADGES; n++)
    if (mates[n].known && (to == 0 || to == n)) esp_now_send(mates[n].mac, (const uint8_t *)data, len);
}

// ---------- Radio ----------
// Runs in the Wi-Fi task whenever any ESP-NOW packet arrives. Keep it short.
void onReceive(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
  if (len < (int)sizeof(Header)) return;
  const Header *h = (const Header *)data;
  if (h->magic != MAGIC || h->from == me) return;
  if (h->kind == HELLO && len == sizeof(Hello)) {
    const Hello *p = (const Hello *)data;
    if (memcmp(p->team, teamTag, 4) != 0) return;     // another team, or a wrong PIN
    addMate(h->from, info->src_addr);
    if (fromMate(info->src_addr, h->from)) { mates[h->from].status = p->status; mates[h->from].seen = millis(); }
    return;
  }
  if (!fromMate(info->src_addr, h->from)) return;     // only paired badges get past here
  if (h->to != 0 && h->to != me) return;
  mates[h->from].seen = millis();
  if (h->kind == VOICE && len == sizeof(Voice)) {
    if (state == TALKING) return;
    if (state == LISTENING && h->from != talker) return;   // one talker at a time
    talker = h->from;
    xQueueSend(rxQueue, data, 0);
  } else if (h->kind == SOS) {
    if (!sosFrom) sosFrom = h->from;
  } else if (h->kind == ACK) {
    sosAnswered = true;
  }
}

void sendHello() {
  Hello p = {};
  p.h = { MAGIC, HELLO, me, 0, seq++ };
  memcpy(p.team, teamTag, 4);
  p.status = myStatus;
  esp_now_send(BROADCAST, (uint8_t *)&p, sizeof(p));
}

void sendSmall(Kind k, uint8_t to) { Header h = { MAGIC, (uint8_t)k, me, to, seq++ }; sendTo(to, &h, sizeof(h)); }

// ---------- Sound ----------
void speakerOn(bool on) { digitalWrite(AMP_SD_PIN, on ? HIGH : LOW); }

void beep(int freq, int ms) {
  int16_t buf[80];
  int total = SAMPLE_RATE * ms / 1000, half = SAMPLE_RATE / freq / 2;
  speakerOn(true);
  for (int i = 0; i < total; ) {
    int n = min(80, total - i);
    for (int j = 0; j < n; j++, i++) buf[j] = ((i / half) % 2) ? 3000 : -3000;
    speaker.write((uint8_t *)buf, n * 2);
  }
  delay(ms + 20);
  if (state != LISTENING) speakerOn(false);
}

void sendVoice() {
  static int16_t raw[SAMPLES * 2];
  static int32_t dc = 0;
  if (mic.readBytes((char *)raw, sizeof(raw)) != sizeof(raw)) return;   // waits ~25 ms
  Voice p;
  p.h = { MAGIC, VOICE, me, target, seq++ };
  for (int i = 0; i < SAMPLES; i++) {
    int32_t s = (raw[2 * i] + raw[2 * i + 1]) / 2;   // 16 kHz -> 8 kHz
    dc += (s - dc) / 64;
    s = (s - dc) * MIC_GAIN;
    p.audio[i] = constrain(s >> 8, -128, 127);
  }
  sendTo(target, &p, sizeof(p));                      // a direct call only reaches that badge
}

void playVoice(const Voice &p) {
  static int16_t out[SAMPLES];
  for (int i = 0; i < SAMPLES; i++) out[i] = p.audio[i] * VOLUME;
  speaker.write((uint8_t *)out, sizeof(out));
}

// ---------- Actions ----------
void startTalking() {
  state = TALKING;
  beep(1200, 60);
  int16_t junk[256];
  mic.readBytes((char *)junk, sizeof(junk));
  Serial.printf("Talking to %s\n", target ? String("badge " + String(target)).c_str() : "everyone");
}
void stopTalking()    { state = IDLE; xQueueReset(rxQueue); beep(800, 60); }
void startListening() { state = LISTENING; speakerOn(true); }
void stopListening() {
  int16_t quiet[SAMPLES] = { 0 };
  speaker.write((uint8_t *)quiet, sizeof(quiet));
  state = IDLE; talker = 0;
  beep(800, 60);
}

// Select: everyone, then each badge that's been heard recently, then everyone again
void nextTarget() {
  for (int k = 1; k <= MAX_BADGES + 1; k++) {
    uint8_t t = (target + k) % (MAX_BADGES + 1);
    if (t == 0 || (t != me && mates[t].known && millis() - mates[t].seen < GONE_AFTER)) { target = t; break; }
  }
  selectShown = millis();
  Serial.printf("Talk to: %s\n", target ? String("badge " + String(target)).c_str() : "everyone");
  for (int i = 0; i <= target; i++) { beep(1500, 40); delay(60); }
}

void nextStatus() {
  myStatus = (myStatus + 1) % 4;
  prefs.putUChar("status", myStatus);
  Serial.printf("Status: %s\n", STATUS_NAME[myStatus]);
  sendHello();                                        // tell the team straight away
}

// ---------- The ring ----------
void segment(int n, Colour c, float k) {
  for (int i = 0; i < 3; i++) leds.setPixelColor((n - 1) * 3 + i, leds.Color(c.r * k, c.g * k, c.b * k));
}

void showRing() {
  unsigned long now = millis();
  bool flash = (now / 250) % 2;
  if (sosFrom || sosSending) {                        // SOS: flash red and the sender's colour
    Colour c = flash ? Colour{255, 0, 0} : BADGE_COLOUR[sosFrom ? sosFrom : me];
    leds.fill(leds.Color(c.r, c.g, c.b));
  } else if (state == TALKING) {
    Colour c = BADGE_COLOUR[target];
    leds.fill(leds.Color(c.r, c.g, c.b));
  } else if (state == LISTENING) {
    Colour c = BADGE_COLOUR[talker];
    float k = 0.55 + 0.45 * sin(now * 2 * PI / 400.0);
    leds.fill(leds.Color(c.r * k, c.g * k, c.b * k));
  } else if (now - selectShown < 2000) {             // just pressed Select: show who
    Colour c = BADGE_COLOUR[target];
    leds.fill(leds.Color(c.r * 0.3, c.g * 0.3, c.b * 0.3));
  } else {                                            // resting: everyone's status
    leds.clear();
    for (int n = 1; n <= MAX_BADGES; n++) {
      if (n == me) segment(n, STATUS_COLOUR[myStatus], 0.08);
      else if (mates[n].known && now - mates[n].seen < GONE_AFTER) segment(n, STATUS_COLOUR[mates[n].status], 0.08);
    }
  }
  leds.show();
}

// ---------- Pairing ----------
String ask(const char *q) {
  Serial.println(q);
  while (!Serial.available()) delay(10);
  String s = Serial.readStringUntil('\n');
  s.trim();
  return s;
}

void pairing() {
  leds.fill(leds.Color(0, 0, 40)); leds.show();
  delay(1500);                                        // time to open the Serial Monitor
  String pin = ask("PAIRING. Type the team PIN (6 digits) and press Enter:");
  while (pin.length() != 6) pin = ask("The PIN must be 6 digits. Try again:");
  int n = ask("Badge number (1-4):").toInt();
  while (n < 1 || n > MAX_BADGES) n = ask("1, 2, 3 or 4:").toInt();
  prefs.putString("pin", pin);
  prefs.putUChar("me", n);
  Serial.println("Saved. Restarting.");
  delay(300);
  ESP.restart();
}

void setup() {
  Serial.begin(115200);
  pinMode(TALK_PIN, INPUT_PULLUP);
  pinMode(SELECT_PIN, INPUT_PULLUP);
  pinMode(STATUS_PIN, INPUT_PULLUP);
  pinMode(AMP_SD_PIN, OUTPUT);
  speakerOn(false);
  leds.begin();
  prefs.begin("badge", false);
  if (digitalRead(SELECT_PIN) == LOW || prefs.getString("pin", "").length() != 6) pairing();
  me = prefs.getUChar("me", 1);
  myStatus = prefs.getUChar("status", 0) % 4;
  keysFromPin(prefs.getString("pin", ""));

  mic.setPinsPdmRx(MIC_CLK, MIC_DATA);
  if (!mic.begin(I2S_MODE_PDM_RX, SAMPLE_RATE * 2, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO)) Serial.println("Mic failed");
  speaker.setPins(I2S_BCLK, I2S_LRC, I2S_DOUT);
  if (!speaker.begin(I2S_MODE_STD, SAMPLE_RATE, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO)) Serial.println("Speaker failed");

  rxQueue = xQueueCreate(12, sizeof(Voice));          // up to 300 ms of incoming voice
  WiFi.mode(WIFI_STA);
  WiFi.disconnect();
  esp_wifi_set_channel(RADIO_CHANNEL, WIFI_SECOND_CHAN_NONE);
  if (esp_now_init() != ESP_OK) Serial.println("ESP-NOW failed");
  esp_now_set_pmk(pmk);
  esp_now_peer_info_t bc = {};
  memcpy(bc.peer_addr, BROADCAST, 6);
  bc.channel = RADIO_CHANNEL;
  bc.encrypt = false;                                 // only HELLO goes out this way
  esp_now_add_peer(&bc);
  esp_now_register_recv_cb(onReceive);

  Serial.printf("Badge %u ready. Status: %s\n", me, STATUS_NAME[myStatus]);
  sendHello();
  beep(1000, 80);
}

void loop() {
  unsigned long now = millis();
  bool talkDown = digitalRead(TALK_PIN) == LOW, selectDown = digitalRead(SELECT_PIN) == LOW;

  // SOS: emblem and Select held together for 3 seconds
  if (talkDown && selectDown) {
    if (!bothDown) bothDown = now;
    if (!sosSending && now - bothDown > SOS_MS) { sosSending = true; sosAnswered = false; lastSos = 0; Serial.println("SOS sent"); }
  } else bothDown = 0;
  if (sosSending && now - lastSos > 1000) { sendSmall(SOS, 0); lastSos = now; beep(2000, 80); }
  if (sosSending && sosAnswered) { sosSending = false; Serial.println("SOS answered"); beep(1000, 200); }

  // A teammate's SOS: alarm until you press the emblem to answer
  if (sosFrom) {
    if ((now / 500) % 2) beep(1800, 60);
    if (talkDown && !selectDown) {
      sendSmall(ACK, sosFrom);
      Serial.printf("Answered SOS from badge %u\n", sosFrom);
      sosFrom = 0;
      while (digitalRead(TALK_PIN) == LOW) delay(10);   // don't start talking on the same press
    }
    showRing();
    return;
  }

  // Talk: hold the emblem (not while starting an SOS)
  if (talkDown && !selectDown) lastTalkDown = now;
  bool talkHeld = now - lastTalkDown < 60;
  if (talkHeld && !talkWasHeld && state == IDLE) startTalking();
  if (!talkHeld && state == TALKING) stopTalking();
  talkWasHeld = talkHeld;

  // Select: short press on release, and only when not holding the emblem
  if (!selectDown && selectWasDown && !talkDown && state == IDLE && !bothDown) nextTarget();
  selectWasDown = selectDown;

  // Status: hold for 0.6 s
  if (digitalRead(STATUS_PIN) == LOW) {
    if (!statusDown) { statusDown = now; statusActed = false; }
    if (!statusActed && now - statusDown >= HOLD_MS) { statusActed = true; nextStatus(); }
  } else statusDown = 0;

  if (now - lastHello > HELLO_EVERY) { sendHello(); lastHello = now; }

  Voice p;
  if (state == TALKING) {
    sendVoice();                                      // takes 25 ms, which paces the loop
  } else if (state == IDLE && uxQueueMessagesWaiting(rxQueue) >= 3) {
    startListening();
  } else if (state == LISTENING && xQueueReceive(rxQueue, &p, 0) == pdTRUE) {
    playVoice(p);
    lastRx = now;
  } else if (state == LISTENING && now - lastRx > 300) {
    stopListening();
  } else if (state == IDLE) {
    delay(5);
  }
  showRing();
}
