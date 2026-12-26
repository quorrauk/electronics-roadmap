// Compares antennas: listens to your router 20 times and gives the average strength.
// Board: XIAO ESP32-S3. It only listens, so you may change the antenna while it runs.
#include <WiFi.h>

const char *NAME = "your-wifi-name";      // no password needed

void setup() {
  Serial.begin(115200);
  delay(1500);
  WiFi.mode(WIFI_STA);
  Serial.println("Press Enter to measure.");
}

void loop() {
  if (!Serial.available()) { delay(20); return; }
  while (Serial.available()) Serial.read();
  int count = 0, lowest = 0, highest = -200;
  float sum = 0;
  for (int i = 0; i < 20; i++) {
    int n = WiFi.scanNetworks(false, false, true, 120);     // true: listen only, 120 ms on each channel
    int best = -200;
    for (int k = 0; k < n; k++) if (WiFi.SSID(k) == NAME) best = max(best, (int)WiFi.RSSI(k));
    WiFi.scanDelete();
    if (best > -200) { sum += best; count++; lowest = min(lowest, best); highest = max(highest, best); }
    Serial.print('.');
  }
  if (!count) Serial.println("\nNever heard it. Is the name right, and is it on 2.4 GHz?");
  else Serial.printf("\n%.1f dBm on average, from %d to %d, heard %d of 20 times\n", sum / count, lowest, highest, count);
}
