// Object-recognising HUD: every few seconds the camera looks, your home server names the main objects,
// and the HUD shows them as a list. Press the button to pause.
// Board: XIAO ESP32-S3 Sense. Libraries: Adafruit SSD1306, Adafruit GFX. Tools -> PSRAM: "OPI PSRAM".
// Uses the same ai-server.py as the AI glasses (mode=objects), or swap in a local YOLO server.
#include "esp_camera.h"
#include <WiFi.h>
#include <HTTPClient.h>
#include <Adafruit_SSD1306.h>
#include <Wire.h>

const char *WIFI_NAME = "your-wifi";
const char *WIFI_PASS = "your-password";
const char *SERVER = "http://192.168.1.20:8000/ask?mode=objects";
const unsigned long EVERY_MS = 5000;        // how often to look (each look costs a little API money)
const int BUTTON = D1;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
bool paused = false;

bool startCamera() {
  camera_config_t c = {};
  c.pin_pwdn = -1; c.pin_reset = -1; c.pin_xclk = 10; c.pin_sccb_sda = 40; c.pin_sccb_scl = 39;
  c.pin_d7 = 48; c.pin_d6 = 11; c.pin_d5 = 12; c.pin_d4 = 14; c.pin_d3 = 16; c.pin_d2 = 18; c.pin_d1 = 17; c.pin_d0 = 15;
  c.pin_vsync = 38; c.pin_href = 47; c.pin_pclk = 13;
  c.xclk_freq_hz = 20000000; c.ledc_channel = LEDC_CHANNEL_0; c.ledc_timer = LEDC_TIMER_0;
  c.pixel_format = PIXFORMAT_JPEG;
  c.frame_size = FRAMESIZE_VGA;             // 640 x 480 is plenty for naming objects
  c.jpeg_quality = 14; c.fb_count = 1; c.fb_location = CAMERA_FB_IN_PSRAM; c.grab_mode = CAMERA_GRAB_LATEST;
  return esp_camera_init(&c) == ESP_OK;
}

// Show "cup, keyboard, plant" as a list, one per line, with a bullet
void showList(const String &csv) {
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setTextSize(1);
  int y = 0, start = 0;
  while (start < (int)csv.length() && y < 64) {
    int comma = csv.indexOf(',', start);
    if (comma < 0) comma = csv.length();
    String item = csv.substring(start, comma); item.trim();
    oled.fillCircle(3, y + 7, 2, SSD1306_WHITE);
    oled.setCursor(10, y + 4); oled.print(item);
    y += 15; start = comma + 1;
  }
  if (paused) { oled.setCursor(92, 56); oled.print("PAUSED"); }
  oled.display();
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
  Wire.begin();
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.ssd1306_command(0xA0); oled.ssd1306_command(0xC8);   // mirrored for the beam-splitter
  showList(startCamera() ? "camera ok, wifi..." : "camera FAILED");
  WiFi.begin(WIFI_NAME, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
}

unsigned long lastLook = 0;
bool was = false;
String lastList = "";
void loop() {
  bool down = digitalRead(BUTTON) == LOW;
  if (down && !was) { paused = !paused; showList(lastList); }
  was = down;
  if (paused || millis() - lastLook < EVERY_MS) { delay(20); return; }
  lastLook = millis();
  camera_fb_t *fb = esp_camera_fb_get();
  if (!fb) return;
  HTTPClient http;
  http.begin(SERVER);
  http.setTimeout(20000);
  http.addHeader("Content-Type", "image/jpeg");
  int code = http.POST(fb->buf, fb->len);
  esp_camera_fb_return(fb);
  if (code == 200) { lastList = http.getString(); showList(lastList); Serial.println(lastList); }
  http.end();
}
