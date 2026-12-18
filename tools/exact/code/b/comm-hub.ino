// Communicator home hub: a base station that sits at home, shows pings from your communicators and badges
// on a screen, forwards them to Home Assistant, and lets Home Assistant send announcements back out.
// Board: XIAO ESP32-S3. Libraries: Adafruit SSD1306, Adafruit GFX.
// Online there are no badges: the PING button pretends one called in, and you can type an announcement.
#define ONLINE_PROTOTYPE 1

#include <WiFi.h>
#include <esp_now.h>
#include <WebServer.h>
#include <HTTPClient.h>
#include <Adafruit_SSD1306.h>
#include <Wire.h>

const char *WIFI_NAME = "your-wifi";
const char *WIFI_PASS = "your-password";
const char *HA_WEBHOOK = "http://homeassistant.local:8123/api/webhook/comm-hub-4h7q";
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
WebServer server(80);
const int PING_BTN = D0, LED = D1;

// Badges send this small packet when you long-press them: "I'm here" or "come and find me"
struct __attribute__((packed)) Ping { uint8_t magic; uint8_t sender; uint8_t kind; };   // kind: 1 = hello, 2 = help
struct __attribute__((packed)) Announce { uint8_t magic; char text[40]; };
const uint8_t PING_MAGIC = 0xC1, ANN_MAGIC = 0xC2;
const uint8_t BROADCAST[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };

String log3[3];                       // the last three events, newest first
volatile bool newPing = false; volatile Ping lastPing;

void addLog(const String &s) {
  log3[2] = log3[1]; log3[1] = log3[0]; log3[0] = s;
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE); oled.setTextSize(1);
  oled.setCursor(0, 0); oled.print("COMM HUB");
  for (int i = 0; i < 3; i++) { oled.setCursor(0, 16 + i * 16); oled.print(log3[i]); }
  oled.display();
  Serial.println(s);
}

void onRecv(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
  if (len == sizeof(Ping) && data[0] == PING_MAGIC) { memcpy((void *)&lastPing, data, sizeof(Ping)); newPing = true; }
}

void forwardToHA(const Ping &p) {
#if !ONLINE_PROTOTYPE
  HTTPClient http; http.begin(HA_WEBHOOK); http.addHeader("Content-Type", "application/json");
  http.POST(String("{\"badge\":") + p.sender + ",\"kind\":\"" + (p.kind == 2 ? "help" : "hello") + "\"}");
  http.end();
#endif
}

void announce(const String &text) {
  Announce a = { ANN_MAGIC, {0} };
  text.substring(0, 39).toCharArray(a.text, 40);
  esp_now_send(BROADCAST, (uint8_t *)&a, sizeof(a));      // every badge in range shows or speaks it
  addLog("> " + text.substring(0, 19));
}

void setup() {
  Serial.begin(115200);
  pinMode(PING_BTN, INPUT_PULLUP); pinMode(LED, OUTPUT);
  Wire.begin(); oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  WiFi.mode(WIFI_STA);
#if !ONLINE_PROTOTYPE
  // ESP-NOW and Wi-Fi share one radio, so they must use the same channel: your router's.
  // Set every badge's CHANNEL to the number this prints.
  WiFi.begin(WIFI_NAME, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  Serial.printf("Hub at http://%s on Wi-Fi channel %d\n", WiFi.localIP().toString().c_str(), WiFi.channel());
  server.on("/announce", []() { announce(server.arg("text")); server.send(200, "text/plain", "sent"); });
  server.begin();
#endif
  esp_now_init();
  esp_now_peer_info_t peer = {}; memcpy(peer.peer_addr, BROADCAST, 6); esp_now_add_peer(&peer);
  esp_now_register_recv_cb(onRecv);
  addLog("Hub ready");
}

bool was = false;
void loop() {
  bool down = digitalRead(PING_BTN) == LOW;
  if (down && !was) { Ping p = { PING_MAGIC, 7, (uint8_t)random(1, 3) }; memcpy((void *)&lastPing, &p, sizeof(p)); newPing = true; }   // online: fake badge 7
  was = down;

  if (newPing) {
    newPing = false;
    Ping p; memcpy(&p, (const void *)&lastPing, sizeof(p));
    addLog(String("Badge ") + p.sender + (p.kind == 2 ? " NEEDS HELP" : " says hi"));
    digitalWrite(LED, HIGH); delay(p.kind == 2 ? 600 : 100); digitalWrite(LED, LOW);
    forwardToHA(p);
  }
  if (Serial.available()) announce(Serial.readStringUntil('\n'));   // type an announcement
  server.handleClient();
  delay(10);
}
