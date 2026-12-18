// Morse-code notification ring: a tiny motor taps messages against your finger.
// Press the button and it taps the time. Send it text over Bluetooth (or the Serial Monitor) and it taps that.
// Board: XIAO ESP32-S3 (on an ESP32-C6 Super Mini use MOTOR = 1, BTN = 0). Online (Wokwi): an LED stands in for the motor, no Bluetooth.
#define ONLINE_PROTOTYPE 1
#include <WiFi.h>
#include <time.h>
#if !ONLINE_PROTOTYPE
  #include <BLEDevice.h>
  #include <BLEServer.h>
#endif

const int MOTOR = D1;       // the motor's transistor (or the LED online)
const int BTN = D0;
const int UNIT = 90;        // ms per dit: fast enough to feel like a quick pattern, slow enough to tell apart

const char *CODES[] = {
  ".-", "-...", "-.-.", "-..", ".", "..-.", "--.", "....", "..", ".---", "-.-", ".-..", "--",
  "-.", "---", ".--.", "--.-", ".-.", "...", "-", "..-", "...-", ".--", "-..-", "-.--", "--..",
  "-----", ".----", "..---", "...--", "....-", ".....", "-....", "--...", "---..", "----."
};

String queue = "";          // text waiting to be tapped out

void tap(int ms) { digitalWrite(MOTOR, HIGH); delay(ms); digitalWrite(MOTOR, LOW); delay(UNIT); }

void tapText(String text) {
  text.toUpperCase();
  for (unsigned i = 0; i < text.length(); i++) {
    char c = text[i];
    int idx = (c >= 'A' && c <= 'Z') ? c - 'A' : (c >= '0' && c <= '9') ? 26 + c - '0' : -1;
    if (c == ' ') { delay(UNIT * 4); continue; }
    if (idx < 0) continue;
    for (const char *p = CODES[idx]; *p; p++) tap(*p == '.' ? UNIT : UNIT * 3);
    delay(UNIT * 2);
  }
}

#if !ONLINE_PROTOTYPE
class Incoming : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *c) override { queue += c->getValue(); queue += " "; }   // tapped out in loop(), not here
};
#endif

void setup() {
  Serial.begin(115200);
  pinMode(MOTOR, OUTPUT);
  pinMode(BTN, INPUT_PULLUP);
  configTzTime("GMT0BST,M3.5.0/1,M10.5.0", "pool.ntp.org");
  WiFi.begin("Wokwi-GUEST", "");             // just long enough to get the time; use your own Wi-Fi for real
#if !ONLINE_PROTOTYPE
  BLEDevice::init("Morse Ring");
  BLEServer *s = BLEDevice::createServer();
  BLEService *svc = s->createService("6b1b0001-5c2e-4f6a-9d2e-2f1c7e8a9b01");
  svc->createCharacteristic("6b1b0002-5c2e-4f6a-9d2e-2f1c7e8a9b01", BLECharacteristic::PROPERTY_WRITE)->setCallbacks(new Incoming());
  svc->start();
  BLEDevice::startAdvertising();
#endif
  Serial.println("Press the button for the time, or type a message.");
}

void loop() {
  if (digitalRead(BTN) == LOW) {
    struct tm t;
    if (getLocalTime(&t, 100)) {
      char hhmm[6];
      sprintf(hhmm, "%02d%02d", t.tm_hour, t.tm_min);
      Serial.printf("Time: %s\n", hhmm);
      tapText(hhmm);
    } else {
      tapText("E");                          // a single dit = "I don't know the time yet"
    }
  }
  if (Serial.available()) { queue += Serial.readStringUntil('\n'); queue += " "; }
  if (queue.length()) {
    String msg = queue; queue = "";
    Serial.println("Tapping: " + msg);
    tapText(msg);
  }
  delay(20);
}
