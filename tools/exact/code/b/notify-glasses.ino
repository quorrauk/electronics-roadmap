// LED notification glasses: two tiny LEDs in the frame blink a colour pattern for each app that notifies you.
// Home Assistant sends the notification to the glasses over Wi-Fi.
// Board: XIAO ESP32-S3 or ESP32-C6 (tiny, Wi-Fi). Library: Adafruit NeoPixel.
// Online, type an app name into the Serial Monitor instead (whatsapp, email, calendar, call).
#define ONLINE_PROTOTYPE 1

#include <Adafruit_NeoPixel.h>
#include <WiFi.h>
#include <WebServer.h>

const char *WIFI_NAME = "your-wifi";
const char *WIFI_PASS = "your-password";

const int LED_PIN = D1;
Adafruit_NeoPixel eyes(2, LED_PIN, NEO_GRB + NEO_KHZ800);   // LED 0 = left arm, LED 1 = right arm
WebServer server(80);

// Each app gets a colour and a number of blinks, so you know who it is without looking at your phone.
struct App { const char *name; uint32_t colour; int blinks; bool urgent; };
const App APPS[] = {
  { "whatsapp", 0x00FF30, 2, false },
  { "email",    0x2060FF, 1, false },
  { "calendar", 0xFFA000, 3, false },
  { "call",     0xFF0000, 6, true },      // urgent: both sides, fast
};
const int NUM_APPS = 4;

void showFor(const App &a) {
  Serial.printf("Notification: %s\n", a.name);
  int on = a.urgent ? 80 : 150, off = a.urgent ? 80 : 250;
  for (int i = 0; i < a.blinks; i++) {
    // Normal: only the left LED (out of the corner of your eye). Urgent: both.
    eyes.setPixelColor(0, a.colour);
    if (a.urgent) eyes.setPixelColor(1, a.colour);
    eyes.show(); delay(on);
    eyes.clear(); eyes.show(); delay(off);
  }
}

void notify(String app) {
  app.toLowerCase(); app.trim();
  for (int i = 0; i < NUM_APPS; i++) if (app == APPS[i].name) { showFor(APPS[i]); return; }
  App other = { "other", 0xFFFFFF, 1, false };     // anything else: one white blink
  showFor(other);
}

void setup() {
  Serial.begin(115200);
  eyes.begin();
  eyes.setBrightness(25);                // tiny LEDs right next to your eye: keep them dim
#if !ONLINE_PROTOTYPE
  WiFi.begin(WIFI_NAME, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  WiFi.setSleep(true);                   // modem sleep between messages: big battery saving
  Serial.print("Glasses at http://"); Serial.println(WiFi.localIP());
  server.on("/notify", []() {            // e.g. http://192.168.1.50/notify?app=whatsapp
    server.send(200, "text/plain", "ok");
    notify(server.arg("app"));
  });
  server.begin();
#endif
  Serial.println("Type an app name: whatsapp, email, calendar, call");
}

void loop() {
#if ONLINE_PROTOTYPE
  if (Serial.available()) notify(Serial.readStringUntil('\n'));
#else
  server.handleClient();
#endif
  delay(5);
}
