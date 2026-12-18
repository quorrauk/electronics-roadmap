// Scout drone camera payload: the XIAO ESP32-S3 Sense streams live video over Wi-Fi to your phone's browser.
// It makes its own Wi-Fi hotspot ("Scout-Cam"), so it works in a field with no router.
// Board: XIAO ESP32-S3 Sense. Tools -> PSRAM: "OPI PSRAM". No extra libraries.
#include "esp_camera.h"
#include <WiFi.h>
#include <WebServer.h>

WebServer server(80);

bool startCamera() {
  camera_config_t c = {};
  c.pin_pwdn = -1; c.pin_reset = -1; c.pin_xclk = 10; c.pin_sccb_sda = 40; c.pin_sccb_scl = 39;
  c.pin_d7 = 48; c.pin_d6 = 11; c.pin_d5 = 12; c.pin_d4 = 14; c.pin_d3 = 16; c.pin_d2 = 18; c.pin_d1 = 17; c.pin_d0 = 15;
  c.pin_vsync = 38; c.pin_href = 47; c.pin_pclk = 13;
  c.xclk_freq_hz = 20000000; c.ledc_channel = LEDC_CHANNEL_0; c.ledc_timer = LEDC_TIMER_0;
  c.pixel_format = PIXFORMAT_JPEG;
  c.frame_size = FRAMESIZE_VGA;           // 640 x 480: smooth over Wi-Fi
  c.jpeg_quality = 15; c.fb_count = 2;    // two buffers: one being sent while the next is taken
  c.fb_location = CAMERA_FB_IN_PSRAM; c.grab_mode = CAMERA_GRAB_LATEST;
  return esp_camera_init(&c) == ESP_OK;
}

// MJPEG: a never-ending web page made of JPEG pictures, one after another. Every browser can show it.
void stream() {
  WiFiClient client = server.client();
  client.print("HTTP/1.1 200 OK\r\nContent-Type: multipart/x-mixed-replace; boundary=frame\r\n\r\n");
  while (client.connected()) {
    camera_fb_t *fb = esp_camera_fb_get();
    if (!fb) break;
    client.printf("--frame\r\nContent-Type: image/jpeg\r\nContent-Length: %u\r\n\r\n", fb->len);
    client.write(fb->buf, fb->len);
    client.print("\r\n");
    esp_camera_fb_return(fb);
  }
}

void setup() {
  Serial.begin(115200);
  if (!startCamera()) Serial.println("Camera failed");
  WiFi.softAP("Scout-Cam", "change-this-password");   // the drone's own network (8+ character password)
  Serial.printf("Join Scout-Cam and open http://%s\n", WiFi.softAPIP().toString().c_str());
  server.on("/", []() { server.send(200, "text/html", "<body style='margin:0;background:#000'><img src='/stream' style='width:100%'>"); });
  server.on("/stream", stream);
  server.begin();
}

void loop() { server.handleClient(); }
