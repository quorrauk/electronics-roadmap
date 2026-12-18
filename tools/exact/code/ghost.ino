// Ghost in the walls: sensors notice people, and knocks, whispers and cold breaths answer from somewhere else.
// One sketch for every board: say what each board has, and which sensors it listens to.
// Board: ESP32-C6 (Super Mini or XIAO) or XIAO ESP32-S3, ESP32 core 3.x. Real whispers: DFRobotDFPlayerMini
// Online in Wokwi: one board does everything (Wokwi can't link boards by radio).

#define ONLINE_PROTOTYPE 1

#include <WiFi.h>
#include <esp_now.h>
#if !ONLINE_PROTOTYPE
#include <DFRobotDFPlayerMini.h>
DFRobotDFPlayerMini player;        // SD card: 0001.mp3 ... your whispers, sighs and creaks
const int WHISPERS = 5;
#endif

// ---------- This board ----------
const char *NAME = "hall";               // short and unique: "hall", "cupboard", "stairs"...
const bool HAS_SENSOR = true, HAS_KNOCKER = true, HAS_VOICE = true, HAS_FAN = true;
const char *LISTEN_TO[] = { "hall" };    // effects here answer these sensors (online: itself)
const int LISTEN_COUNT = 1;
const unsigned long COOLDOWN = ONLINE_PROTOTYPE ? 15000 : 180000;   // quiet time after an effect

// ---------- Pins ----------
const int SENSOR_PIN = D0;     // PIR or LD2410 OUT: HIGH = someone there
const int KNOCK_PIN = D1;      // MOSFET gate for the solenoid (online: an LED)
const int FAN_PIN = D2;        // MOSFET gate for a small fan (online: an LED)
const int SLEEP_PIN = D3;      // button: press to put the ghost to sleep / wake it
const int BUZZER_PIN = D8;     // online stand-in for whispers

struct Msg { char magic[4]; char from[12]; };
uint8_t BROADCAST[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };
volatile bool heard = false;
char heardFrom[12];
bool asleep = false;
unsigned long quietUntil = 0, actAt = 0;
int pending = 0;               // which effect is waiting to happen: 0 none, 1 knock, 2 whisper, 3 both

void onReceive(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
  if (len != sizeof(Msg) || memcmp(data, "GHST", 4) != 0) return;
  memcpy(heardFrom, ((Msg *)data)->from, 12);
  heard = true;
}

bool listensTo(const char *who) {
  for (int i = 0; i < LISTEN_COUNT; i++) if (!strcmp(LISTEN_TO[i], who)) return true;
  return false;
}

// Someone was seen near a sensor we listen to. Decide what (if anything) to do, and when.
void consider(const char *where) {
  unsigned long now = millis();
  if (asleep || now < quietUntil || pending) return;
  int roll = random(0, 100);
  pending = roll < 40 ? 0 : roll < 80 ? 1 : roll < 95 ? 2 : 3;   // often nothing, sometimes a knock, rarely a whisper
  if (!HAS_KNOCKER && pending == 1) pending = HAS_VOICE ? 2 : 0;
  if (!HAS_VOICE && pending >= 2) pending = HAS_KNOCKER ? 1 : 0;
  const char *what[] = { "nothing", "a knock", "a whisper", "a knock and a whisper" };
  Serial.printf("Someone near %s. The ghost chooses %s.\n", where, what[pending]);
  if (pending) actAt = now + random(1000, 4000);     // a pause before it answers is creepier
  else quietUntil = now + 5000;
}

void knock(int times) {
  for (int i = 0; i < times; i++) {
    digitalWrite(KNOCK_PIN, HIGH);
#if ONLINE_PROTOTYPE
    tone(BUZZER_PIN, 120, 30);
#endif
    delay(30);                                        // a short pulse: long ones overheat the solenoid
    digitalWrite(KNOCK_PIN, LOW);
    delay(random(250, 450));
  }
}

void whisper() {
#if ONLINE_PROTOTYPE
  for (int i = 0; i < 12; i++) { tone(BUZZER_PIN, random(900, 1400), 40); delay(50); }   // a hiss
#else
  player.play(random(1, WHISPERS + 1));
#endif
  if (HAS_FAN) { digitalWrite(FAN_PIN, HIGH); delay(1500); digitalWrite(FAN_PIN, LOW); }   // a cold breath
}

void setup() {
  Serial.begin(115200);
  pinMode(SENSOR_PIN, INPUT);
  pinMode(KNOCK_PIN, OUTPUT);
  pinMode(FAN_PIN, OUTPUT);
  pinMode(SLEEP_PIN, INPUT_PULLUP);
  randomSeed(esp_random());
#if !ONLINE_PROTOTYPE
  Serial1.begin(9600, SERIAL_8N1, D7, D6);
  if (HAS_VOICE && !player.begin(Serial1)) Serial.println("DFPlayer not found");
  player.volume(12);                                  // quiet is creepier
  WiFi.mode(WIFI_STA);
  if (esp_now_init() != ESP_OK) Serial.println("ESP-NOW failed");
  esp_now_peer_info_t peer = {};
  memcpy(peer.peer_addr, BROADCAST, 6);
  esp_now_add_peer(&peer);
  esp_now_register_recv_cb(onReceive);
#endif
  Serial.printf("Ghost '%s' is awake\n", NAME);
}

void loop() {
  static bool wasSeen = false, wasPressed = false;
  unsigned long now = millis();

  bool pressed = digitalRead(SLEEP_PIN) == LOW;
  if (pressed && !wasPressed) { asleep = !asleep; Serial.println(asleep ? "The ghost sleeps" : "The ghost wakes"); }
  wasPressed = pressed;

  bool seen = HAS_SENSOR && digitalRead(SENSOR_PIN) == HIGH;
  if (seen && !wasSeen) {                             // someone just arrived
#if ONLINE_PROTOTYPE
    consider(NAME);
#else
    Msg m = { { 'G', 'H', 'S', 'T' }, "" };
    strncpy(m.from, NAME, 11);
    esp_now_send(BROADCAST, (uint8_t *)&m, sizeof(m));   // tell every board
    if (listensTo(NAME)) consider(NAME);
#endif
  }
  wasSeen = seen;

  if (heard) { heard = false; if (listensTo(heardFrom)) consider(heardFrom); }

  if (pending && now >= actAt) {
    if (pending & 1) knock(random(2, 4));
    if (pending & 2) whisper();
    pending = 0;
    quietUntil = millis() + COOLDOWN;
  }
  delay(20);
}
