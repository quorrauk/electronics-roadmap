// Team emblem communicator: REAL BADGE
// Board: Seeed XIAO ESP32-S3 Sense (Arduino board: "XIAO_ESP32S3"), ESP32 core 3.x
// Libraries: Adafruit NeoPixel (everything else comes with the ESP32 core)
// Make at least two badges. Every badge runs exactly this code.
#include <WiFi.h>
#include <esp_now.h>
#include <esp_wifi.h>
#include <ESP_I2S.h>
#include <Adafruit_NeoPixel.h>
#include <Preferences.h>

// ---------- Pins ----------
const int TALK_PIN   = D0;   // emblem button: hold to talk
const int GROUP_PIN  = D1;   // small button: change group
const int LED_PIN    = D2;   // LEDs behind the emblem
const int AMP_SD_PIN = D7;   // amplifier on/off (mute)
const int I2S_LRC    = D4;   // to MAX98357A LRC
const int I2S_BCLK   = D5;   // to MAX98357A BCLK
const int I2S_DOUT   = D6;   // to MAX98357A DIN
const int MIC_CLK    = 42;   // built-in microphone on the Sense board
const int MIC_DATA   = 41;

// ---------- Settings ----------
const int NUM_LEDS = 7;
const uint8_t RADIO_CHANNEL = 1;   // every badge must use the same channel (1-13)
const int MIC_GAIN = 4;            // raise if teammates hear you quietly
const int VOLUME   = 64;           // speaker volume, 1-256

struct Group { const char *name; uint8_t r, g, b; };
Group GROUPS[] = {
  { "Everyone",   255, 255, 255 },
  { "Red team",   255,   0,   0 },
  { "Blue team",    0,  60, 255 },
  { "Gold team",  255, 150,   0 },
  { "Green team",   0, 255,  60 },
};
const int NUM_GROUPS = sizeof(GROUPS) / sizeof(GROUPS[0]);

// ---------- The voice packet ----------
const uint8_t MAGIC = 0xB7;        // marks packets from our badges
const int SAMPLE_RATE = 8000;      // 8,000 sound samples a second: phone quality
const int SAMPLES = 200;           // per packet = 25 ms of voice
struct __attribute__((packed)) VoicePacket {
  uint8_t magic, group, sender, seq;
  int8_t audio[SAMPLES];
};

// ---------- Objects and state ----------
Adafruit_NeoPixel leds(NUM_LEDS, LED_PIN, NEO_GRB + NEO_KHZ800);
Preferences prefs;
I2SClass mic, speaker;
QueueHandle_t rxQueue;
const uint8_t BROADCAST[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };
uint8_t myId, seq = 0;

enum State { IDLE, TALKING, LISTENING };
volatile State state = IDLE;
volatile int myGroup = 1;
unsigned long lastTalkDown = 0, lastRx = 0, lastGroupPress = 0;
bool talkWasHeld = false, groupWasDown = false;

// ---------- Radio ----------
// Runs in the Wi-Fi task whenever any ESP-NOW packet arrives
void onReceive(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
  if (len != sizeof(VoicePacket)) return;
  const VoicePacket *p = (const VoicePacket *)data;
  if (p->magic != MAGIC || p->sender == myId) return;
  if (p->group != myGroup && p->group != 0) return;
  if (state == TALKING) return;
  xQueueSend(rxQueue, p, 0);        // 0 = never wait; drop it if the queue is full
}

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
  delay(ms + 20);                   // let the sound finish before muting
  if (state != LISTENING) speakerOn(false);
}

void sendVoice() {
  static int16_t raw[SAMPLES * 2];  // mic runs at 16 kHz: two raw samples per sent sample
  static int32_t dc = 0;
  if (mic.readBytes((char *)raw, sizeof(raw)) != sizeof(raw)) return;   // waits ~25 ms
  VoicePacket p;
  p.magic = MAGIC; p.group = myGroup; p.sender = myId; p.seq = seq++;
  for (int i = 0; i < SAMPLES; i++) {
    int32_t s = (raw[2 * i] + raw[2 * i + 1]) / 2;   // average pairs: 16 kHz -> 8 kHz
    dc += (s - dc) / 64;                              // track the slow offset...
    s = (s - dc) * MIC_GAIN;                          // ...remove it, then amplify
    p.audio[i] = constrain(s >> 8, -128, 127);        // squeeze 16 bits into 8
  }
  esp_now_send(BROADCAST, (uint8_t *)&p, sizeof(p));
}

void playVoice(const VoicePacket &p) {
  static int16_t out[SAMPLES];
  for (int i = 0; i < SAMPLES; i++) out[i] = p.audio[i] * VOLUME;
  speaker.write((uint8_t *)out, sizeof(out));        // waits while the speaker catches up
}

// ---------- Actions ----------
void startTalking() {
  state = TALKING;
  beep(1200, 60);
  int16_t junk[256];
  mic.readBytes((char *)junk, sizeof(junk));         // throw away old sound in the mic buffer
}
void stopTalking()    { state = IDLE; xQueueReset(rxQueue); beep(800, 60); }
void startListening() { state = LISTENING; speakerOn(true); }
void stopListening() {
  int16_t quiet[SAMPLES] = { 0 };
  speaker.write((uint8_t *)quiet, sizeof(quiet));    // end on silence, not a click
  state = IDLE;
  beep(800, 60);                                     // "over" beep
}
void busy() {
  leds.fill(leds.Color(255, 0, 0)); leds.show();
  delay(150);
}
void nextGroup() {
  myGroup = (myGroup + 1) % NUM_GROUPS;
  prefs.putInt("group", myGroup);
  Serial.printf("Group: %s\n", GROUPS[myGroup].name);
  for (int i = 0; i <= myGroup; i++) { beep(1500, 40); delay(80); }
}

void showLeds() {
  Group &g = GROUPS[myGroup];
  float k = 0.08;
  if (state == TALKING)   k = 1.0;
  if (state == LISTENING) k = 0.55 + 0.45 * sin(millis() * 2 * PI / 400.0);
  leds.fill(leds.Color(g.r * k, g.g * k, g.b * k));
  leds.show();
}

void setup() {
  Serial.begin(115200);
  pinMode(TALK_PIN, INPUT_PULLUP);
  pinMode(GROUP_PIN, INPUT_PULLUP);
  pinMode(AMP_SD_PIN, OUTPUT);
  speakerOn(false);
  leds.begin();
  prefs.begin("badge", false);
  myGroup = prefs.getInt("group", 1) % NUM_GROUPS;

  mic.setPinsPdmRx(MIC_CLK, MIC_DATA);
  if (!mic.begin(I2S_MODE_PDM_RX, SAMPLE_RATE * 2, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO)) Serial.println("Mic failed");
  speaker.setPins(I2S_BCLK, I2S_LRC, I2S_DOUT);
  if (!speaker.begin(I2S_MODE_STD, SAMPLE_RATE, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO)) Serial.println("Speaker failed");

  rxQueue = xQueueCreate(12, sizeof(VoicePacket));   // up to 300 ms of incoming voice
  WiFi.mode(WIFI_STA);
  WiFi.disconnect();
  esp_wifi_set_channel(RADIO_CHANNEL, WIFI_SECOND_CHAN_NONE);
  uint8_t mac[6];
  WiFi.macAddress(mac);
  myId = mac[5];                                     // last byte of the badge's unique address
  if (esp_now_init() != ESP_OK) Serial.println("ESP-NOW failed");
  esp_now_peer_info_t peer = {};
  memcpy(peer.peer_addr, BROADCAST, 6);
  peer.channel = RADIO_CHANNEL;
  peer.encrypt = false;
  esp_now_add_peer(&peer);
  esp_now_register_recv_cb(onReceive);

  Serial.printf("Badge %u ready, group: %s\n", myId, GROUPS[myGroup].name);
  beep(1000, 80);
}

void loop() {
  unsigned long now = millis();

  if (digitalRead(TALK_PIN) == LOW) lastTalkDown = now;
  bool talkHeld = now - lastTalkDown < 60;
  if (talkHeld && !talkWasHeld) {
    if (state == IDLE) startTalking();
    else if (state == LISTENING) busy();
  }
  if (!talkHeld && state == TALKING) stopTalking();
  talkWasHeld = talkHeld;

  bool groupDown = digitalRead(GROUP_PIN) == LOW;
  if (groupDown && !groupWasDown && now - lastGroupPress > 200 && state == IDLE) {
    lastGroupPress = now;
    nextGroup();
  }
  groupWasDown = groupDown;

  VoicePacket p;
  if (state == TALKING) {
    sendVoice();                                     // takes 25 ms, which paces the loop
  } else if (state == IDLE && uxQueueMessagesWaiting(rxQueue) >= 3) {
    startListening();                                // wait for 75 ms of voice before playing
  } else if (state == LISTENING && xQueueReceive(rxQueue, &p, 0) == pdTRUE) {
    playVoice(p);
    lastRx = now;
  } else if (state == LISTENING && now - lastRx > 300) {
    stopListening();
  } else if (state == IDLE) {
    delay(5);
  }
  showLeds();
}
