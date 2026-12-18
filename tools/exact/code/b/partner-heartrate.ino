// Shared heart-rate display: shows your partner's live heart rate on a small screen by the bed or on your
// wrist, with a heart that beats in time and a 2-minute graph. It reads ANY standard Bluetooth heart-rate
// strap or watch in "broadcast heart rate" mode, or your own fitness band from Step 20.
// Board: XIAO ESP32-S3 or C6. Libraries: Adafruit SSD1306, Adafruit GFX. Bluetooth is built in.
// Online a knob is the heart rate (Wokwi can't do Bluetooth).
#define ONLINE_PROTOTYPE 1
#include <Adafruit_SSD1306.h>
#include <Wire.h>
#if !ONLINE_PROTOTYPE
  #include <BLEDevice.h>
#endif

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
const int KNOB = D0, LED = D1;
volatile int bpm = 0;
volatile unsigned long lastReading = 0;
uint8_t history[96];                          // one reading every 1.25 s for 2 minutes

#if !ONLINE_PROTOTYPE
// The Bluetooth Heart Rate Service is a standard: every strap and watch uses the same numbers.
static BLEUUID HR_SERVICE((uint16_t)0x180D), HR_MEASUREMENT((uint16_t)0x2A37);
BLEAdvertisedDevice *found = nullptr;

void onHeartRate(BLERemoteCharacteristic *c, uint8_t *data, size_t len, bool notify) {
  // Byte 0 is flags. If bit 0 is set the rate is 16 bits (bytes 1-2), otherwise 8 bits (byte 1).
  bpm = (data[0] & 1) ? (data[1] | data[2] << 8) : data[1];
  lastReading = millis();
}

class Finder : public BLEAdvertisedDeviceCallbacks {
  void onResult(BLEAdvertisedDevice d) {
    if (d.haveServiceUUID() && d.isAdvertisingService(HR_SERVICE)) {
      Serial.printf("Found %s\n", d.getName().c_str());
      found = new BLEAdvertisedDevice(d);
      BLEDevice::getScan()->stop();
    }
  }
};

bool connect() {
  BLEClient *client = BLEDevice::createClient();
  if (!client->connect(found)) return false;
  BLERemoteService *svc = client->getService(HR_SERVICE);
  if (!svc) return false;
  BLERemoteCharacteristic *ch = svc->getCharacteristic(HR_MEASUREMENT);
  if (!ch || !ch->canNotify()) return false;
  ch->registerForNotify(onHeartRate);          // the strap now sends a reading every second by itself
  Serial.println("Connected");
  return true;
}
#endif

void drawHeart(int x, int y, int s) {          // two circles and a triangle make a heart
  oled.fillCircle(x - s / 2, y, s / 2 + 1, SSD1306_WHITE);
  oled.fillCircle(x + s / 2, y, s / 2 + 1, SSD1306_WHITE);
  oled.fillTriangle(x - s - 1, y + 1, x + s + 1, y + 1, x, y + s + 3, SSD1306_WHITE);
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  Wire.begin(); oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
#if !ONLINE_PROTOTYPE
  BLEDevice::init("HR display");
  BLEScan *scan = BLEDevice::getScan();
  scan->setAdvertisedDeviceCallbacks(new Finder());
  scan->setActiveScan(true);
  Serial.println("Looking for a heart-rate strap or watch...");
  while (!found) scan->start(5, false);
  while (!connect()) { Serial.println("Couldn't connect, retrying"); delay(2000); }
#endif
}

unsigned long nextBeat = 0, nextHistory = 0;
void loop() {
#if ONLINE_PROTOTYPE
  bpm = 50 + analogRead(KNOB) * 130 / 4095;   // 50 to 180 bpm
  lastReading = millis();
#endif
  bool fresh = millis() - lastReading < 5000 && bpm > 0;
  if (millis() > nextHistory) {
    nextHistory = millis() + 1250;
    memmove(history, history + 1, sizeof(history) - 1);
    history[95] = fresh ? constrain(bpm, 40, 200) : 0;
  }
  // Beat the heart (and the LED) in time: the gap between beats is 60,000 ms divided by bpm
  bool beat = false;
  if (fresh && millis() > nextBeat) { nextBeat = millis() + 60000 / bpm; }
  if (fresh && nextBeat - millis() > 60000 / bpm - 120) beat = true;    // "on" for the first 120 ms of each beat
  digitalWrite(LED, beat);

  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
  if (fresh) {
    drawHeart(12, 10, beat ? 9 : 6);
    oled.setTextSize(3); oled.setCursor(30, 2); oled.print(bpm);
    oled.setTextSize(1); oled.setCursor(92, 16); oled.print("bpm");
  } else {
    oled.setTextSize(1); oled.setCursor(0, 8); oled.print("No reading");
  }
  for (int i = 1; i < 96; i++)                  // the graph: 40 bpm at the bottom, 200 at the top
    if (history[i] && history[i - 1])
      oled.drawLine(16 + i - 1, 63 - (history[i - 1] - 40) * 30 / 160, 16 + i, 63 - (history[i] - 40) * 30 / 160, SSD1306_WHITE);
  oled.display();
  delay(20);
}
