// How far away is my router? Only listens to its strength. First calibrate at 1 m and at 4 m, then walk.
// Board: XIAO ESP32-S3 with its antenna. Button from D1 to GND.
#include <WiFi.h>
const bool PRETEND = true;                        // true: a pretend walk. false: your own Wi-Fi, only listening
const char* NAME = "MyWiFi";
float walkAt = 1;                                 // where the pretend walker really is

float look() {                                    // the mean of 8 readings, in dBm
  float sum = 0; int n = 0;
  while (n < 8) {
    if (PRETEND) { sum += -45 - 27 * log10(walkAt) + random(-40, 41) / 10.0; n++; continue; }
    int found = WiFi.scanNetworks(false, false, false, 120), best = 0;
    for (int i = 0; i < found; i++) if (WiFi.SSID(i) == NAME && (best == 0 || WiFi.RSSI(i) > best)) best = WiFi.RSSI(i);
    WiFi.scanDelete(); if (best) { sum += best; n++; }
  }
  return sum / n;
}
void waitForButton() { if (PRETEND) { delay(500); return; } while (digitalRead(D1)) delay(10); delay(1500); }

float A = -45, n = 2;                             // dBm at 1 m, and how fast it falls

void setup() {
  Serial.begin(115200); pinMode(D1, INPUT_PULLUP); delay(1500);
  if (!PRETEND) WiFi.mode(WIFI_STA);
  Serial.println("Stand 1 m away and press"); waitForButton(); walkAt = 1; A = look();
  Serial.println("Now 4 m away and press"); waitForButton(); walkAt = 4; float far = look();
  // TODO 1: n = (A - far) / (10 * log10(4))
  Serial.printf("At 1 m: %.0f dBm. n = %.2f (2 in open space, 2.5 to 4 in houses)\n", A, n);
}

void loop() {
  static int k = 0; const float WAY[] = { 1, 2, 3, 5, 8, 6, 4, 2 };
  waitForButton(); walkAt = WAY[k++ % 8];
  float r = look();
  // TODO 2: d = 10 to the power of (A - r) / (10 n)
  float d = 1;
  Serial.printf("%.0f dBm  %.1f m", r, d);
  if (PRETEND) Serial.printf("   really %.0f", walkAt);
  Serial.println(); delay(1000);
}
