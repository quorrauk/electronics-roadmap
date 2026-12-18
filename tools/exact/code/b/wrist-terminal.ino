// Wrist terminal: a retro-futuristic forearm computer with tabs, turned with a dial.
// VITALS (battery, uptime), SENSE (temperature), MAP (GPS), RADIO (messages to other terminals) and HOME.
// Board: XIAO ESP32-S3. Screen: 2.8" ILI9341 (320 x 240, SPI). Libraries: Adafruit ILI9341, Adafruit GFX Library, TinyGPSPlus.
// Online (Wokwi): everything works except GPS, which shows a pretend position.
#define ONLINE_PROTOTYPE 1
#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
#include <WiFi.h>
#include <esp_now.h>
#include <TinyGPSPlus.h>

const int TFT_CS = D1, TFT_DC = D2;             // SPI uses D8 (SCK), D9 (MISO), D10 (MOSI); screen RST goes to 3V3
const int ENC_A = D0, ENC_B = D4, ENC_SW = D5;  // the dial: two pulse pins and its push switch
const int BTN_ACT = D6, BTN_BACK = D7;          // ACTION and BACK buttons
const int GPS_RX = D3;                          // the GPS module's TX goes here (we only listen)
const char *MY_NAME = "UNIT-7";                 // your terminal's name

Adafruit_ILI9341 tft(TFT_CS, TFT_DC);
TinyGPSPlus gps;
const uint16_t AMBER = 0xFD20, DIM = 0x7A00, BG = 0x0000;   // the classic amber-on-black look
const char *TABS[] = { "VITALS", "SENSE", "MAP", "RADIO", "HOME" };
const int NUM_TABS = 5;
int tab = 0;
bool dirty = true;                              // only redraw the screen when something changed
String inbox[4];                                // the last 4 radio messages
uint8_t BROADCAST[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };
bool lightOn = false;

void onRadio(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
  String m = String((const char *)data).substring(0, min(len, 40));
  for (int i = 3; i > 0; i--) inbox[i] = inbox[i - 1];
  inbox[0] = m;
  if (tab == 3) dirty = true;
}

void header() {
  tft.fillRect(0, 0, 320, 28, BG);
  for (int i = 0; i < NUM_TABS; i++) {          // tab strip: the current tab is filled in
    int x = i * 64;
    if (i == tab) tft.fillRect(x + 2, 2, 60, 22, AMBER); else tft.drawRect(x + 2, 2, 60, 22, DIM);
    tft.setTextColor(i == tab ? BG : AMBER); tft.setTextSize(1);
    tft.setCursor(x + 32 - strlen(TABS[i]) * 3, 9); tft.print(TABS[i]);
  }
}

void line(int row, const char *label, String value) {
  tft.setTextSize(2); tft.setTextColor(DIM); tft.setCursor(12, 44 + row * 30); tft.print(label);
  tft.setTextColor(AMBER); tft.setCursor(150, 44 + row * 30); tft.print(value);
}

void body() {
  tft.fillRect(0, 30, 320, 210, BG);
  tft.drawRect(4, 32, 312, 204, DIM);
  if (tab == 0) {
    float v = analogReadMilliVolts(D9) * 2 / 1000.0;     // no battery online: reads ~0
    line(0, "UNIT", MY_NAME);
    line(1, "UPTIME", String(millis() / 60000) + " min");
    line(2, "BATTERY", v > 0.5 ? String(v, 2) + " V" : String("USB"));
    line(3, "MEMORY", String(ESP.getFreeHeap() / 1024) + " KB");
    line(4, "SIGNAL", WiFi.status() == WL_CONNECTED ? String(WiFi.RSSI()) + " dBm" : String("--"));
  } else if (tab == 1) {
    line(0, "CORE", String(temperatureRead(), 1) + " C");   // the chip's own temperature sensor
    line(1, "CPU", String(getCpuFrequencyMhz()) + " MHz");   // add your own sensors as new lines here
    line(3, "ADD", "your sensors");
  } else if (tab == 2) {
#if ONLINE_PROTOTYPE
    double lat = 51.5007, lon = -0.1246; int sats = 7;     // pretend position (Westminster)
#else
    double lat = gps.location.lat(), lon = gps.location.lng(); int sats = gps.satellites.value();
#endif
    line(0, "LAT", String(lat, 5));
    line(1, "LON", String(lon, 5));
    line(2, "SATS", String(sats));
    // A little radar-style plot: we're the dot in the middle, crosshairs every 50 px.
    tft.drawCircle(250, 170, 50, DIM); tft.drawCircle(250, 170, 25, DIM); tft.fillCircle(250, 170, 3, AMBER);
  } else if (tab == 3) {
    tft.setTextSize(1); tft.setTextColor(DIM); tft.setCursor(12, 40); tft.print("INCOMING  (ACTION = send PING)");
    for (int i = 0; i < 4; i++) { tft.setTextSize(2); tft.setTextColor(i ? DIM : AMBER); tft.setCursor(12, 60 + i * 30); tft.print(inbox[i].length() ? inbox[i] : String("...")); }
  } else {
    line(0, "LIGHTS", lightOn ? "ON" : "OFF");
    line(2, "ACTION", "toggle");
  }
}

void action() {
  if (tab == 3) {
    String m = String(MY_NAME) + ": PING";
    esp_now_send(BROADCAST, (const uint8_t *)m.c_str(), m.length() + 1);
    inbox[3] = inbox[2]; inbox[2] = inbox[1]; inbox[1] = inbox[0]; inbox[0] = "(sent) " + m;
  }
  if (tab == 4) lightOn = !lightOn;     // swap for a Home Assistant call, as in the spell gloves
  dirty = true;
}

void setup() {
  Serial.begin(115200);
  pinMode(ENC_A, INPUT_PULLUP); pinMode(ENC_B, INPUT_PULLUP); pinMode(ENC_SW, INPUT_PULLUP);
  pinMode(BTN_ACT, INPUT_PULLUP); pinMode(BTN_BACK, INPUT_PULLUP);
  tft.begin();
  tft.setRotation(1);                   // landscape, 320 x 240
  tft.fillScreen(BG);
  Serial1.begin(9600, SERIAL_8N1, GPS_RX, -1);   // GPS modules talk at 9600 baud by default
  WiFi.mode(WIFI_STA);
  if (esp_now_init() == ESP_OK) {
    esp_now_register_recv_cb(onRadio);
    esp_now_peer_info_t p = {}; memcpy(p.peer_addr, BROADCAST, 6); esp_now_add_peer(&p);
  }
  header();
}

int lastA = HIGH;
bool actWas = false, backWas = false;
unsigned long lastBody = 0;

void loop() {
  while (Serial1.available()) gps.encode(Serial1.read());   // feed GPS sentences to the decoder as they arrive

  int a = digitalRead(ENC_A);
  if (a != lastA && a == LOW) {                             // one click of the dial
    tab = (digitalRead(ENC_B) != a) ? (tab + 1) % NUM_TABS : (tab + NUM_TABS - 1) % NUM_TABS;   // B tells us which way
    header(); dirty = true;
  }
  lastA = a;
  bool act = digitalRead(BTN_ACT) == LOW || digitalRead(ENC_SW) == LOW;
  if (act && !actWas) action();
  actWas = act;
  bool back = digitalRead(BTN_BACK) == LOW;
  if (back && !backWas) { tab = 0; header(); dirty = true; }
  backWas = back;

  if (dirty || millis() - lastBody > 2000) { body(); dirty = false; lastBody = millis(); }   // live values refresh every 2 s
  delay(2);
}
