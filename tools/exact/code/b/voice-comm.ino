// Communicator: talk to other communicators by radio (ESP-NOW), walkie-talkie style, with the classic chirps.
// One program, two styles:
//   STYLE_FLIP 1: flip-open communicator. Opening the lid (a reed switch) opens the channel; hold TALK to speak.
//   STYLE_FLIP 0: tap badge. Tap the badge (a touch pad) to start talking, tap again to stop.
// Board: XIAO ESP32-S3 Sense (built-in mic). Library: Adafruit NeoPixel. Speaker through a MAX98357A amp.
// Online there's no radio partner or audio: the program runs the same states with a buzzer for the chirps.
#define ONLINE_PROTOTYPE 1
#define STYLE_FLIP 1

#include <WiFi.h>
#include <esp_now.h>
#include <esp_wifi.h>
#include <Adafruit_NeoPixel.h>
#if !ONLINE_PROTOTYPE
  #include <ESP_I2S.h>
  I2SClass mic, speaker;
#endif

const int TALK_PIN = D0;      // flip: TALK button. badge: touch pad (a copper or metal emblem)
const int LID_PIN = D1;       // flip only: reed switch, closed (LOW) when the lid is shut
const int LED_PIN = D2;
const int BUZZ = D3;          // online chirps
const int I2S_LRC = D4, I2S_BCLK = D5, I2S_DOUT = D6, AMP_SD = D7;
Adafruit_NeoPixel leds(3, LED_PIN, NEO_GRB + NEO_KHZ800);

const uint8_t CHANNEL = 1, MAGIC = 0xC0;
const int RATE = 8000, SAMPLES = 200;          // 8 kHz phone-quality voice, 25 ms per packet
struct __attribute__((packed)) Packet { uint8_t magic, sender, seq; int8_t audio[SAMPLES]; };
const uint8_t BROADCAST[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };
uint8_t myId = 0, seq = 0;
QueueHandle_t rx;

enum State { CLOSED, OPEN, TALKING, LISTENING };
State state = CLOSED;
const char *NAMES[] = { "closed", "open (listening for calls)", "TALKING", "receiving" };
void go(State s) { state = s; Serial.printf("State: %s\n", NAMES[s]); }
unsigned long lastRx = 0;

// ---- Sound ----
void chirp(bool up) {                   // the signature two-tone chirp: rising to open, falling to close
#if ONLINE_PROTOTYPE
  for (int i = 0; i < 2; i++) { tone(BUZZ, up ? 1400 + i * 700 : 2100 - i * 700); delay(70); }
  noTone(BUZZ);
#else
  digitalWrite(AMP_SD, HIGH);
  int16_t buf[RATE / 14];
  for (int n = 0; n < 2; n++) {
    int f = up ? 1400 + n * 700 : 2100 - n * 700;
    for (int i = 0; i < RATE / 14; i++) buf[i] = 4000 * sin(2 * PI * f * i / RATE);
    speaker.write((uint8_t *)buf, sizeof(buf));
  }
  delay(40);
  if (state != LISTENING) digitalWrite(AMP_SD, LOW);
#endif
}

// The home hub (optional): we say hello to it when opened, and it can send announcements to every badge
struct __attribute__((packed)) Ping { uint8_t magic, sender, kind; };
const uint8_t PING_MAGIC = 0xC1, ANN_MAGIC = 0xC2;
char announcement[40]; volatile bool newAnnouncement = false;
void sayHello() { Ping p = { PING_MAGIC, myId, 1 }; esp_now_send(BROADCAST, (uint8_t *)&p, sizeof(p)); }

void onRecv(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
  if (len == 41 && data[0] == ANN_MAGIC) { memcpy(announcement, data + 1, 40); announcement[39] = 0; newAnnouncement = true; return; }
  if (len != sizeof(Packet) || data[0] != MAGIC || data[1] == myId) return;
  if (state == OPEN || state == LISTENING) xQueueSend(rx, data, 0);
}

void sendVoice() {
#if ONLINE_PROTOTYPE
  static unsigned long last = 0;
  if (millis() - last > 1000) { last = millis(); Serial.println("  ...sending voice packets (40 a second)"); }
  delay(25);
#else
  static int16_t raw[SAMPLES * 2]; static int32_t dc = 0;
  if (mic.readBytes((char *)raw, sizeof(raw)) != sizeof(raw)) return;
  Packet p; p.magic = MAGIC; p.sender = myId; p.seq = seq++;
  for (int i = 0; i < SAMPLES; i++) {
    int32_t s = (raw[2 * i] + raw[2 * i + 1]) / 2;      // 16 kHz -> 8 kHz
    dc += (s - dc) / 64; s = (s - dc) * 4;               // remove offset, amplify
    p.audio[i] = constrain(s >> 8, -128, 127);           // 16 bits -> 8 bits
  }
  esp_now_send(BROADCAST, (uint8_t *)&p, sizeof(p));
#endif
}

void play(const Packet &p) {
#if !ONLINE_PROTOTYPE
  static int16_t out[SAMPLES];
  for (int i = 0; i < SAMPLES; i++) out[i] = p.audio[i] * 64;
  speaker.write((uint8_t *)out, sizeof(out));
#endif
}

// ---- Inputs ----
bool lidOpen() {
#if STYLE_FLIP
  return digitalRead(LID_PIN) == HIGH;        // magnet away from the reed switch = open
#else
  return true;                                // a badge is always "open"
#endif
}
bool talkInput() {
#if STYLE_FLIP || ONLINE_PROTOTYPE
  return digitalRead(TALK_PIN) == LOW;
#else
  return touchRead(TALK_PIN) > 60000;         // the S3's touch reading rises when a finger is on the pad: calibrate
#endif
}

void setup() {
  Serial.begin(115200);
  pinMode(TALK_PIN, INPUT_PULLUP); pinMode(LID_PIN, INPUT_PULLUP); pinMode(AMP_SD, OUTPUT);
  leds.begin();
#if !ONLINE_PROTOTYPE
  mic.setPinsPdmRx(42, 41);
  mic.begin(I2S_MODE_PDM_RX, RATE * 2, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO);
  speaker.setPins(I2S_BCLK, I2S_LRC, I2S_DOUT);
  speaker.begin(I2S_MODE_STD, RATE, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO);
#endif
  rx = xQueueCreate(12, sizeof(Packet));
  WiFi.mode(WIFI_STA);
  esp_wifi_set_channel(CHANNEL, WIFI_SECOND_CHAN_NONE);
  uint8_t mac[6]; WiFi.macAddress(mac); myId = mac[5];
  esp_now_init();
  esp_now_peer_info_t peer = {}; memcpy(peer.peer_addr, BROADCAST, 6); peer.channel = CHANNEL; esp_now_add_peer(&peer);
  esp_now_register_recv_cb(onRecv);
  go(lidOpen() ? OPEN : CLOSED);
}

bool talkWas = false, talking = false;
void loop() {
  bool open = lidOpen();
  if (!open && state != CLOSED) { chirp(false); go(CLOSED); }
  if (open && state == CLOSED) { chirp(true); go(OPEN); sayHello(); }
  if (newAnnouncement) { newAnnouncement = false; Serial.printf("Hub says: %s\n", announcement); chirp(true); chirp(true); }

  bool t = talkInput();
#if STYLE_FLIP
  talking = t;                                // flip: hold to talk
#else
  if (t && !talkWas) talking = !talking;      // badge: tap to start, tap to stop
#endif
  talkWas = t;

  if (talking && state == OPEN) { chirp(true); go(TALKING); }
  if (!talking && state == TALKING) { chirp(false); go(OPEN); }

  Packet p;
  if (state == TALKING) sendVoice();
  else if (state == OPEN && xQueueReceive(rx, &p, 0)) { digitalWrite(AMP_SD, HIGH); go(LISTENING); play(p); lastRx = millis(); }
  else if (state == LISTENING) {
    if (xQueueReceive(rx, &p, 30 / portTICK_PERIOD_MS)) { play(p); lastRx = millis(); }
    else if (millis() - lastRx > 400) { go(OPEN); chirp(false); }   // they've stopped talking
  }

  // LEDs: dim blue when open, bright while talking, pulsing green while receiving
  uint32_t c = 0;
  if (state == OPEN) c = leds.Color(0, 10, 40);
  if (state == TALKING) c = leds.Color(0, 80, 255);
  if (state == LISTENING) c = leds.Color(0, 120 + 100 * sin(millis() / 80.0), 40);
  leds.fill(c); leds.show();
  if (state != TALKING) delay(5);
}
