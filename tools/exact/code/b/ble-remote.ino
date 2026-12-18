// Bluetooth LE remote: your phone switches the LED, and button presses arrive on your phone.
// Board: ESP32-C6 Super Mini (or any ESP32 with Bluetooth LE). Uses the BLE library that comes with the ESP32 boards.
// Phone: the free nRF Connect app (Android and iPhone), or the web page in step "Make your own phone page".
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLE2902.h>

const int LED_PIN = 2;        // an LED (with a 330 ohm resistor) from pin 2 to GND
const int BTN_A = 0;          // two buttons to GND
const int BTN_B = 1;

// UUIDs are names for your service and its characteristics. These are made up (from uuidgenerator.net):
// make your own for anything you share, so it can't clash with someone else's device.
#define SERVICE_UUID "6b1a0001-5c2e-4f6a-9d2e-2f1c7e8a9b01"
#define LED_UUID     "6b1a0002-5c2e-4f6a-9d2e-2f1c7e8a9b01"   // phone WRITES 0 or 1 here
#define BTN_UUID     "6b1a0003-5c2e-4f6a-9d2e-2f1c7e8a9b01"   // board NOTIFIES "A" or "B" here

BLECharacteristic *btnChar;
bool connected = false;
bool lastA = false, lastB = false;

class ServerEvents : public BLEServerCallbacks {
  void onConnect(BLEServer *s) override { connected = true; Serial.println("Phone connected"); }
  void onDisconnect(BLEServer *s) override {
    connected = false;
    Serial.println("Phone disconnected: advertising again");
    BLEDevice::startAdvertising();          // without this, nobody can find the board again until reset
  }
};

class LedEvents : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *c) override {
    String v = c->getValue();               // whatever the phone wrote
    bool on = v.length() && (v[0] == 1 || v[0] == '1');   // accept the byte 0x01 or the text "1"
    digitalWrite(LED_PIN, on);
    Serial.printf("LED %s\n", on ? "ON" : "OFF");
  }
};

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BTN_A, INPUT_PULLUP);
  pinMode(BTN_B, INPUT_PULLUP);

  BLEDevice::init("Spark Remote");          // the name your phone will show
  BLEServer *server = BLEDevice::createServer();
  server->setCallbacks(new ServerEvents());
  BLEService *svc = server->createService(SERVICE_UUID);

  BLECharacteristic *ledChar = svc->createCharacteristic(LED_UUID, BLECharacteristic::PROPERTY_WRITE);
  ledChar->setCallbacks(new LedEvents());

  btnChar = svc->createCharacteristic(BTN_UUID, BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_NOTIFY);
  btnChar->addDescriptor(new BLE2902());    // the "switch on notifications" setting the phone ticks
  btnChar->setValue("-");

  svc->start();
  BLEAdvertising *adv = BLEDevice::getAdvertising();
  adv->addServiceUUID(SERVICE_UUID);
  adv->setScanResponse(true);
  BLEDevice::startAdvertising();
  Serial.println("Advertising as \"Spark Remote\"");
}

void send(const char *what) {
  btnChar->setValue(what);
  if (connected) btnChar->notify();         // push it to the phone straight away
  Serial.printf("Button %s\n", what);
}

void loop() {
  bool a = digitalRead(BTN_A) == LOW, b = digitalRead(BTN_B) == LOW;
  if (a && !lastA) send("A");
  if (b && !lastB) send("B");
  lastA = a; lastB = b;
  delay(20);                                // also debounces the buttons
}
