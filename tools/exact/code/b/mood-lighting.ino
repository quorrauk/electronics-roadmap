// Room mood lighting: an LED strip with saved scenes (warm, deep red, slow pulse, candle, music) chosen
// from a page on your phone or a button, with a brightness slider and a gentle fade between scenes.
// Board: XIAO ESP32-S3 Sense (its microphone powers the music mode). Library: Adafruit NeoPixel.
// Online a knob stands in for the music, and the button changes scene.
#define ONLINE_PROTOTYPE 1
#include <WiFi.h>
#include <WebServer.h>
#include <Adafruit_NeoPixel.h>
#if !ONLINE_PROTOTYPE
  #include <ESP_I2S.h>
  I2SClass mic;
#endif

const char *WIFI_NAME = "your-wifi";
const char *WIFI_PASS = "your-password";
const int STRIP = D1, BTN = D0, KNOB = D2;
const int LEDS = 24;                    // online; set to your strip's length
Adafruit_NeoPixel strip(LEDS, STRIP, NEO_GRB + NEO_KHZ800);
WebServer server(80);
const char *SCENES[] = { "Off", "Warm", "Deep red", "Slow pulse", "Candle", "Music" };
const int NUM = 6;
int scene = 1, bright = 120;
float fade = 1;                          // 0..1: how far we are into a new scene's fade-in

const char PAGE[] PROGMEM = R"html(<!doctype html><meta name=viewport content="width=device-width">
<style>body{background:#111;color:#eee;font:18px sans-serif;text-align:center}button{width:80%;padding:14px;margin:6px;border-radius:12px;border:0;background:#333;color:#fff;font-size:18px}</style>
<h2>Mood lighting</h2><div id=b></div><p>Brightness<br><input type=range min=10 max=255 value=120 oninput="fetch('/b?v='+this.value)" style="width:80%"></p>
<script>['Off','Warm','Deep red','Slow pulse','Candle','Music'].forEach((n,i)=>{let e=document.createElement('button');e.textContent=n;e.onclick=()=>fetch('/s?n='+i);b.appendChild(e)})</script>)html";

float music() {
#if ONLINE_PROTOTYPE
  return analogRead(KNOB) / 4095.0;
#else
  int16_t s[256];
  if (mic.readBytes((char *)s, sizeof(s)) != sizeof(s)) return 0;
  long sum = 0; for (int i = 0; i < 256; i++) sum += s[i];
  int avg = sum / 256; long dev = 0;
  for (int i = 0; i < 256; i++) dev += abs(s[i] - avg);
  return constrain((dev / 256) / 2000.0, 0, 1);
#endif
}

void setScene(int n) { scene = n; fade = 0; Serial.printf("Scene: %s\n", SCENES[n]); }

void setup() {
  Serial.begin(115200);
  pinMode(BTN, INPUT_PULLUP);
  strip.begin();
#if !ONLINE_PROTOTYPE
  mic.setPinsPdmRx(42, 41);
  mic.begin(I2S_MODE_PDM_RX, 16000, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO);
  WiFi.begin(WIFI_NAME, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  Serial.printf("Open http://%s on your phone\n", WiFi.localIP().toString().c_str());
  server.on("/", []() { server.send_P(200, "text/html", PAGE); });
  server.on("/s", []() { setScene(constrain(server.arg("n").toInt(), 0, NUM - 1)); server.send(200, "text/plain", "ok"); });
  server.on("/b", []() { bright = constrain(server.arg("v").toInt(), 10, 255); server.send(200, "text/plain", "ok"); });
  server.begin();
#endif
  setScene(1);
}

float flame[LEDS];
float level = 0;
bool was = false;
void loop() {
  server.handleClient();
  bool down = digitalRead(BTN) == LOW;
  if (down && !was) setScene((scene + 1) % NUM);
  was = down;

  fade = min(1.0f, fade + 0.02f);                       // about 1 second to fade a new scene in
  float raw = music(); level = raw > level ? raw : level * 0.9;
  for (int i = 0; i < LEDS; i++) {
    float r = 0, g = 0, b = 0;
    switch (scene) {
      case 1: r = 255; g = 120; b = 40; break;           // warm white
      case 2: r = 160; g = 0; b = 8; break;              // deep red
      case 3: { float k = 0.2 + 0.8 * (0.5 + 0.5 * sin(millis() / 1600.0)); r = 200 * k; g = 0; b = 80 * k; } break;
      case 4: flame[i] = constrain(flame[i] + random(-50, 51) / 1000.0 + (0.8 - flame[i]) * 0.08, 0.3, 1.0);
              r = 255 * flame[i]; g = 90 * flame[i] * flame[i]; break;
      case 5: { float k = constrain(level * 1.5 - fabs(i - LEDS / 2.0) / (LEDS / 2.0) + 0.3, 0, 1); r = 255 * k; g = 0; b = 120 * k; } break;
    }
    float k = fade * bright / 255.0;
    strip.setPixelColor(i, strip.Color(r * k, g * k, b * k));
  }
  strip.show();
  delay(20);
}
