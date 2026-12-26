// Turn your board, and see where its antenna is deaf: a rose of twelve directions.
// Board: XIAO ESP32-S3 with its antenna. Button from D1 to GND.
#include <WiFi.h>
const bool PRETEND = true;                        // true: a pretend antenna. false: your home Wi-Fi, only listening
const char* NAME = "MyWiFi";                      // the name of your own network. No password needed, it only listens

int look(int direction) {                         // dBm, or 0 if nothing was heard
  if (PRETEND) return -55 + 12 * log10(0.06f + pow(cos(direction * PI / 6), 2)) + random(-4, 5) - (random(10) == 0 ? 12 : 0);
  int n = WiFi.scanNetworks(false, false, false, 120), best = 0;
  for (int i = 0; i < n; i++) if (WiFi.SSID(i) == NAME && (best == 0 || WiFi.RSSI(i) > best)) best = WiFi.RSSI(i);
  WiFi.scanDelete();
  return best;
}

float middle(int direction) {                     // of 9 readings. A mean would be pulled down by a single bad one
  int v[9];
  for (int i = 0; i < 9; ) { int r = look(direction); if (r) v[i++] = r; else { Serial.println("I don't hear it"); delay(500); } }
  for (int i = 1; i < 9; i++) for (int j = i; j > 0 && v[j - 1] > v[j]; j--) { int t = v[j]; v[j] = v[j - 1]; v[j - 1] = t; }
  return v[4];
}

void waitForButton() {
  if (PRETEND) { delay(300); return; }
  while (digitalRead(D1)) delay(10);
  delay(1500);                                    // time to step back: your body is in the way, too
}

void setup() {
  Serial.begin(115200); pinMode(D1, INPUT_PULLUP); delay(1500);
  if (!PRETEND) WiFi.mode(WIFI_STA);
  Serial.println("Turn it by 30 degrees each time, and press the button");
}

void loop() {
  float best = -200, worst = 0;
  for (int d = 0; d < 12; d++) {
    waitForButton(); float r = middle(d); best = max(best, r); worst = min(worst, r);
    Serial.printf("%3d degrees  %4.0f dBm  ", d * 30, r);
    for (int i = -90; i < r; i += 2) Serial.print('#');
    Serial.println();
  }
  Serial.printf("Best minus worst: %.0f dB, so %.0f times the power\n\n", best - worst, pow(10, (best - worst) / 10));
  delay(3000);
}
