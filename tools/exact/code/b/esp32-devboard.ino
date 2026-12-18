// Bring-up test for your own ESP32-S3 board: run this first on every new board you make.
// It reports the chip, flash and PSRAM, checks the battery voltage, the button and the LEDs,
// and scans Wi-Fi, so you know each block of your design works.
// Board: your board, as "ESP32S3 Dev Module" (set Flash Size and PSRAM to match your module).
// Change the pins below to match YOUR schematic.
#include <WiFi.h>

const int LED_STATUS = 2;      // your status LED (through a resistor to GND)
const int LED_CHARGE_SENSE = -1; // optional: a pin reading the charger's STAT line, or -1 if you didn't wire one
const int BOOT_BTN = 0;        // GPIO0: the BOOT button on every ESP32-S3 design
const int VBAT_SENSE = 4;      // battery through a 100k/100k divider (so the pin sees half the battery voltage)

void check(const char *what, bool ok) {
  Serial.printf("[%s] %s\n", ok ? " OK " : "FAIL", what);
}

void setup() {
  Serial.begin(115200);
  delay(1500);                          // give USB time to appear on your computer
  Serial.println("\n=== Board bring-up ===");
  Serial.printf("Chip: %s rev %d, %d cores, %d MHz\n", ESP.getChipModel(), ESP.getChipRevision(), ESP.getChipCores(), ESP.getCpuFreqMHz());
  Serial.printf("Flash: %u MB   PSRAM: %u KB\n", ESP.getFlashChipSize() / (1024 * 1024), ESP.getPsramSize() / 1024);
  check("USB serial works (you're reading this)", true);
  check("PSRAM found (only if your module has it, e.g. N8R8)", ESP.getPsramSize() > 0);

  pinMode(LED_STATUS, OUTPUT);
  pinMode(BOOT_BTN, INPUT_PULLUP);
  if (LED_CHARGE_SENSE >= 0) pinMode(LED_CHARGE_SENSE, INPUT_PULLUP);

  // Battery: analogReadMilliVolts uses the chip's factory calibration, so it's accurate to about 1-2%.
  float vbat = analogReadMilliVolts(VBAT_SENSE) * 2 / 1000.0;
  Serial.printf("Battery: %.2f V\n", vbat);
  check("Battery voltage looks like a LiPo (3.0-4.25 V), or ~0 V with no battery", vbat < 0.3 || (vbat > 3.0 && vbat < 4.25));
  if (LED_CHARGE_SENSE >= 0) Serial.printf("Charger says: %s\n", digitalRead(LED_CHARGE_SENSE) == LOW ? "charging" : "not charging / full");

  WiFi.mode(WIFI_STA);
  int n = WiFi.scanNetworks();
  Serial.printf("Wi-Fi networks seen: %d\n", n);
  for (int i = 0; i < n && i < 5; i++) Serial.printf("   %-24s %d dBm\n", WiFi.SSID(i).c_str(), WiFi.RSSI(i));
  check("Antenna works (sees at least one network, strongest better than -75 dBm)", n > 0 && WiFi.RSSI(0) > -75);
  Serial.println("Now press BOOT: the LED should toggle.");
}

bool led = false, was = false;
void loop() {
  bool down = digitalRead(BOOT_BTN) == LOW;
  if (down && !was) {
    led = !led;
    digitalWrite(LED_STATUS, led);
    Serial.printf("BOOT pressed: LED %s\n", led ? "on" : "off");
  }
  was = down;
  delay(20);
}
