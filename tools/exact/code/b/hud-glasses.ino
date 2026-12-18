// Clip-on HUD glasses: a tiny OLED reflected in a piece of glass shows the time and messages from your phone.
// Messages arrive over Bluetooth LE (from the subtitle page, or any BLE app such as nRF Connect).
// Board: XIAO ESP32-S3 or ESP32-C6. Libraries: Adafruit SSD1306, Adafruit GFX.
// Online, type a message into the Serial Monitor instead.
#define ONLINE_PROTOTYPE 1

#include <Adafruit_SSD1306.h>
#include <Wire.h>
#include <BLEDevice.h>
#include <BLEServer.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define SERVICE_UUID "6e400001-b5a3-f393-e0a9-e50e24dcca9e"   // the well-known "Nordic UART" service
#define RX_UUID      "6e400002-b5a3-f393-e0a9-e50e24dcca9e"   // the phone writes text here

String message = "";
unsigned long messageAt = 0;
volatile bool fresh = false;
String incoming;

// The glass reflects the screen, which flips it left-to-right. Two commands tell the SSD1306 to draw
// itself mirrored, so the reflection reads the right way round. (Online we leave it normal.)
void mirror(bool on) {
  oled.ssd1306_command(on ? 0xA0 : 0xA1);   // segment re-map: column 0 on the left or right
  oled.ssd1306_command(0xC8);               // COM scan direction: keep top at the top
}

class RxCallback : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *c) override {   // runs when the phone sends text
    incoming = String(c->getValue().c_str());
    fresh = true;
  }
};

// Word-wrap a message into 21-character lines (the width of size-1 text on a 128-pixel screen).
void drawWrapped(const String &text, int y) {
  String line = "";
  int start = 0;
  while (start < (int)text.length() && y < 64) {
    int space = text.indexOf(' ', start);
    if (space < 0) space = text.length();
    String word = text.substring(start, space);
    if (line.length() + word.length() + 1 > 21) { oled.setCursor(0, y); oled.print(line); y += 10; line = ""; }
    line += (line.length() ? " " : "") + word;
    start = space + 1;
  }
  if (y < 64) { oled.setCursor(0, y); oled.print(line); }
}

void draw() {
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setTextSize(2);
  oled.setCursor(0, 0);
  unsigned long s = millis() / 1000 + 9 * 3600;          // pretend clock starting at 09:00 (add NTP for real time)
  oled.printf("%02lu:%02lu", (s / 3600) % 24, (s / 60) % 60);
  oled.setTextSize(1);
  if (message.length() && millis() - messageAt < 15000) drawWrapped(message, 22);   // messages fade after 15 s
  oled.display();
}

void setup() {
  Serial.begin(115200);
  Wire.begin();
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  mirror(!ONLINE_PROTOTYPE);
  oled.dim(true);                                         // in front of your eye, dim is plenty
  BLEDevice::init("Spark HUD");
  BLEServer *srv = BLEDevice::createServer();
  BLEService *svc = srv->createService(SERVICE_UUID);
  BLECharacteristic *rx = svc->createCharacteristic(RX_UUID, BLECharacteristic::PROPERTY_WRITE | BLECharacteristic::PROPERTY_WRITE_NR);
  rx->setCallbacks(new RxCallback());
  svc->start();
  BLEDevice::getAdvertising()->addServiceUUID(SERVICE_UUID);
  BLEDevice::startAdvertising();
  Serial.println("HUD ready. Type a message:");
}

void loop() {
  if (Serial.available()) { incoming = Serial.readStringUntil('\n'); fresh = true; }
  if (fresh) {
    fresh = false;
    message = incoming; messageAt = millis();
    Serial.printf("Showing: %s\n", message.c_str());
  }
  static unsigned long last = 0;
  if (millis() - last > 200) { last = millis(); draw(); }
}
