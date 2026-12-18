// Desk AI companion: a little round face that blinks and looks around. Every so often (or when you press
// its button) it takes a photo of your desk, asks your home AI server for a friendly comment, and "says" it
// in a speech bubble with a chirp.
// Board: XIAO ESP32-S3 Sense (camera). Libraries: Adafruit GFX, Adafruit ILI9341 (online) / Adafruit GC9A01A.
// Online there's no camera or server, so it picks from a few made-up comments.
#define ONLINE_PROTOTYPE 1

#include <SPI.h>
#include <Adafruit_GFX.h>
#include <WiFi.h>
#if ONLINE_PROTOTYPE
  #include <Adafruit_ILI9341.h>
  Adafruit_ILI9341 tft(D3, D2, D1);
#else
  #include <Adafruit_GC9A01A.h>
  #include <HTTPClient.h>
  #include "esp_camera.h"
  Adafruit_GC9A01A tft(D3, D2, D1);
  const char *WIFI_NAME = "your-wifi";
  const char *WIFI_PASS = "your-password";
  const char *SERVER = "http://192.168.1.20:8000/ask?mode=companion";
#endif

const int BUTTON = D0, BUZZ = D6;
const uint16_t BG = 0x0000, FACE = 0x07FF, WHITE = 0xFFFF;
const unsigned long COMMENT_EVERY = 10UL * 60 * 1000;    // a comment every 10 minutes

int lookX = 0, lookY = 0;          // where the eyes are looking, -10..10
String bubble = "";
unsigned long bubbleAt = 0;

void drawFace(bool blink) {
  tft.fillRect(40, 60, 160, 70, BG);
  for (int side = -1; side <= 1; side += 2) {
    int cx = 120 + side * 45 + lookX, cy = 95 + lookY;
    if (blink) tft.fillRoundRect(cx - 22, cy - 3, 44, 6, 3, FACE);
    else { tft.fillRoundRect(cx - 22, cy - 28, 44, 56, 18, FACE); tft.fillCircle(cx + lookX / 2, cy - 10, 6, WHITE); }
  }
}

void say(const String &text) {
  bubble = text; bubbleAt = millis();
  tft.fillRect(10, 140, 220, 90, BG);
  tft.drawRoundRect(20, 145, 200, 70, 10, WHITE);
  tft.setTextColor(WHITE); tft.setTextSize(1);
  tft.setCursor(28, 155);
  tft.print(text);                 // GFX wraps at the screen edge; keep answers short (the server asks for 15 words)
  for (int f = 900; f < 1600; f += 140) { tone(BUZZ, f, 40); delay(45); }   // a little chirp
}

String getComment() {
#if ONLINE_PROTOTYPE
  const char *fake[] = { "That mug looks empty. Tea break?", "Nice soldering! Tidy those offcuts.", "You've been sitting a while. Stretch!", "Is that a new sensor? Ooh." };
  return fake[random(4)];
#else
  camera_fb_t *fb = esp_camera_fb_get();
  if (!fb) return "My camera's not working.";
  HTTPClient http; http.begin(SERVER); http.setTimeout(30000);
  http.addHeader("Content-Type", "image/jpeg");
  int code = http.POST(fb->buf, fb->len);
  esp_camera_fb_return(fb);
  String s = code == 200 ? http.getString() : "I can't reach my brain.";
  http.end();
  return s;
#endif
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
  tft.begin();
  tft.fillScreen(BG);
#if !ONLINE_PROTOTYPE
  camera_config_t c = {};
  c.pin_pwdn = -1; c.pin_reset = -1; c.pin_xclk = 10; c.pin_sccb_sda = 40; c.pin_sccb_scl = 39;
  c.pin_d7 = 48; c.pin_d6 = 11; c.pin_d5 = 12; c.pin_d4 = 14; c.pin_d3 = 16; c.pin_d2 = 18; c.pin_d1 = 17; c.pin_d0 = 15;
  c.pin_vsync = 38; c.pin_href = 47; c.pin_pclk = 13; c.xclk_freq_hz = 20000000;
  c.ledc_channel = LEDC_CHANNEL_0; c.ledc_timer = LEDC_TIMER_0; c.pixel_format = PIXFORMAT_JPEG;
  c.frame_size = FRAMESIZE_VGA; c.jpeg_quality = 14; c.fb_count = 1; c.fb_location = CAMERA_FB_IN_PSRAM;
  esp_camera_init(&c);
  WiFi.begin(WIFI_NAME, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
#endif
  drawFace(false);
  say("Hello! I'm watching your desk.");
}

unsigned long nextBlink = 2000, nextLook = 1000, lastComment = 0;
bool was = false;
void loop() {
  unsigned long now = millis();
  if (now > nextBlink) { drawFace(true); delay(120); drawFace(false); nextBlink = now + random(2000, 6000); }   // random blinks look alive
  if (now > nextLook) { lookX = random(-10, 11); lookY = random(-6, 7); drawFace(false); nextLook = now + random(1500, 4000); }
  if (bubble.length() && now - bubbleAt > 12000) { tft.fillRect(10, 140, 220, 90, BG); bubble = ""; }

  bool down = digitalRead(BUTTON) == LOW;
  if ((down && !was) || now - lastComment > COMMENT_EVERY) {
    lastComment = now;
    lookX = 0; lookY = -6; drawFace(false);       // look up "thinking"
    say(getComment());
  }
  was = down;
  delay(20);
}
