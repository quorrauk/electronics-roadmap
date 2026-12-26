// Range test: one board sends numbered packets, the other shows signal strength and how many get lost.
// Board: XIAO ESP32-S3 (two of them, same sketch)
#include <WiFi.h>
#include <esp_now.h>

#define SENDER 1                           // 1 on the first board, 0 on the second

const uint8_t ALL[6] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};
struct Packet { uint32_t number; };

volatile uint32_t first = 0, last = 0, got = 0;
volatile int32_t strength = 0;

void heard(const esp_now_recv_info_t *info, const uint8_t *data, int length) {
  if (length != sizeof(Packet)) return;
  Packet p;
  memcpy(&p, data, sizeof p);
  if (got == 0) first = p.number;
  last = p.number;
  got = got + 1;
  strength = strength + info->rx_ctrl->rssi;
}

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  if (esp_now_init() != ESP_OK) { Serial.println("ESP-NOW didn't start"); while (true) delay(1000); }
  if (SENDER) {
    esp_now_peer_info_t peer = {};
    memcpy(peer.peer_addr, ALL, 6);
    esp_now_add_peer(&peer);
  } else {
    esp_now_register_recv_cb(heard);
  }
}

void loop() {
  if (SENDER) {
    static Packet p = {0};
    p.number++;
    esp_now_send(ALL, (uint8_t *)&p, sizeof p);   // to everybody, so nothing is sent again if it's lost
    delay(20);
    return;
  }
  first = last = got = 0; strength = 0;
  delay(2000);
  uint32_t sent = got ? last - first + 1 : 0;
  if (!got) Serial.println("nothing heard");
  else Serial.printf("%d dBm   %lu of %lu packets   %.1f %% lost\n", (int)(strength / (int32_t)got),
                     (unsigned long)got, (unsigned long)sent, 100.0 * (sent - got) / sent);
}
