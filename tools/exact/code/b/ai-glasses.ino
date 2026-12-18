// AI camera glasses: press the button, the XIAO ESP32-S3 Sense takes a photo, sends it to your home AI server,
// and shows the answer on the HUD screen. Hold the button for "read the text".
// Board: XIAO ESP32-S3 Sense (camera). Libraries: Adafruit SSD1306, Adafruit GFX.
// Tools -> PSRAM: "OPI PSRAM" must be on for the camera.
#include "esp_camera.h"
#include <WiFi.h>
#include <HTTPClient.h>
#include <Adafruit_SSD1306.h>
#include <Wire.h>

const char *WIFI_NAME = "your-wifi";
const char *WIFI_PASS = "your-password";
const char *SERVER = "http://192.168.1.20:8000/ask";   // the computer running ai-server.py

const int BUTTON = D1;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

// The XIAO ESP32-S3 Sense's camera pins (from Seeed's documentation)
bool startCamera() {
  camera_config_t c = {};
  c.pin_pwdn = -1; c.pin_reset = -1; c.pin_xclk = 10; c.pin_sccb_sda = 40; c.pin_sccb_scl = 39;
  c.pin_d7 = 48; c.pin_d6 = 11; c.pin_d5 = 12; c.pin_d4 = 14; c.pin_d3 = 16; c.pin_d2 = 18; c.pin_d1 = 17; c.pin_d0 = 15;
  c.pin_vsync = 38; c.pin_href = 47; c.pin_pclk = 13;
  c.xclk_freq_hz = 20000000;
  c.ledc_channel = LEDC_CHANNEL_0; c.ledc_timer = LEDC_TIMER_0;
  c.pixel_format = PIXFORMAT_JPEG;
  c.frame_size = FRAMESIZE_SVGA;        // 800 x 600: enough detail for the AI, small enough to send fast
  c.jpeg_quality = 12;                  // 0-63, lower = better quality and bigger file
  c.fb_count = 1;
  c.fb_location = CAMERA_FB_IN_PSRAM;
  c.grab_mode = CAMERA_GRAB_LATEST;     // always the newest picture, not one taken earlier
  return esp_camera_init(&c) == ESP_OK;
}

void show(const char *title, const String &text) {
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setTextSize(1);
  oled.setCursor(0, 0); oled.print(title);
  oled.setCursor(0, 12); oled.print(text);   // the library wraps long text onto the next line
  oled.display();
}

String askAI(const char *mode) {
  camera_fb_t *fb = esp_camera_fb_get();
  if (!fb) return "Camera error";
  HTTPClient http;
  http.begin(String(SERVER) + "?mode=" + mode);
  http.setTimeout(30000);                    // AI answers can take several seconds
  http.addHeader("Content-Type", "image/jpeg");
  int code = http.POST(fb->buf, fb->len);
  esp_camera_fb_return(fb);                  // give the picture's memory back straight away
  String answer = code == 200 ? http.getString() : "Server error " + String(code);
  http.end();
  return answer;
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
  Wire.begin();
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.ssd1306_command(0xA0); oled.ssd1306_command(0xC8);   // mirrored for the beam-splitter (see the HUD glasses)
  show("AI glasses", startCamera() ? "Camera OK" : "Camera FAILED");
  WiFi.begin(WIFI_NAME, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  show("AI glasses", "Ready: press to ask");
}

void loop() {
  if (digitalRead(BUTTON) == LOW) {
    unsigned long down = millis();
    while (digitalRead(BUTTON) == LOW) delay(10);
    const char *mode = millis() - down > 800 ? "read" : "describe";   // long press = read text
    show("Thinking...", mode);
    String answer = askAI(mode);
    Serial.println(answer);
    show(mode, answer);
  }
  delay(20);
}
