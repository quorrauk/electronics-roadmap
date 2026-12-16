// 1) Add these lines at the very top, under the other #include lines:
#include <BLEDevice.h>
#include <BLEServer.h>

const char *BLE_NAME = "Band";      // keep it generic: don't use your name
const char *PIN_CODE = "2580";      // change this! Stops strangers changing your signal
#define SERVICE_UUID "8f1d0001-6b7c-4d2a-9e3f-5a1c2b3d4e5f"
#define SIGNAL_UUID  "8f1d0002-6b7c-4d2a-9e3f-5a1c2b3d4e5f"

// 2) Add these two classes just above setup():
// The phone writes text like "2580:2" (PIN, colon, signal number starting from 0)
class SignalWrite : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *c) override {
    String v = c->getValue();
    int colon = v.indexOf(':');
    if (colon < 0 || v.substring(0, colon) != PIN_CODE) {
      Serial.println("Wrong PIN, ignored");
      return;
    }
    int n = v.substring(colon + 1).toInt();
    if (n >= 0 && n < NUM_SIGNALS) { current = n; save(); }
  }
};

class Reconnect : public BLEServerCallbacks {
  void onDisconnect(BLEServer *s) override { BLEDevice::startAdvertising(); }  // let the phone connect again
};

// 3) Add this function above setup():
void startBluetooth() {
  BLEDevice::init(BLE_NAME);
  BLEServer *server = BLEDevice::createServer();
  server->setCallbacks(new Reconnect());
  BLEService *service = server->createService(SERVICE_UUID);
  BLECharacteristic *ch = service->createCharacteristic(SIGNAL_UUID, BLECharacteristic::PROPERTY_WRITE);
  ch->setCallbacks(new SignalWrite());
  service->start();
  BLEDevice::getAdvertising()->addServiceUUID(SERVICE_UUID);
  BLEDevice::startAdvertising();
  Serial.println("Bluetooth ready");
}

// 4) Add this line at the end of setup():
//    startBluetooth();
