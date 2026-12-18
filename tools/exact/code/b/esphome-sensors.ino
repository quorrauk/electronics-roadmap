// Room sensor, online: try out the readings and the "is anyone here?" logic before you flash ESPHome.
// Board: XIAO ESP32-S3 in Wokwi (your real sensor runs the ESPHome file on the ESP32-C6).
// Library: DHT sensor library. Wokwi has no SHT40 or LD2410, so a DHT22 and a PIR sensor stand in.
#include <DHT.h>

DHT dht(D0, DHT22);
const int PRESENCE = D1;           // PIR out (real: the LD2410's OUT pin does the same job: HIGH = someone there)
const int LED = D2;                // lights while the room counts as occupied
const unsigned long HOLD_MS = 10000;   // stay "occupied" for 10 s after the last detection (real: a few minutes)

unsigned long lastSeen = 0;
bool occupied = false;

void setup() {
  Serial.begin(115200);
  dht.begin();
  pinMode(PRESENCE, INPUT);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (digitalRead(PRESENCE)) lastSeen = millis();
  bool nowOccupied = lastSeen != 0 && millis() - lastSeen < HOLD_MS;
  if (nowOccupied != occupied) {
    occupied = nowOccupied;
    Serial.println(occupied ? "Occupancy: ON (someone came in)" : "Occupancy: OFF (room empty)");
  }
  digitalWrite(LED, occupied);

  static unsigned long last = 0;
  if (millis() - last > 5000) {          // like ESPHome's update_interval
    last = millis();
    float t = dht.readTemperature(), h = dht.readHumidity();
    if (isnan(t)) Serial.println("Sensor not answering");
    else Serial.printf("Temperature %.1f C, humidity %.0f %%\n", t, h);
  }
  delay(50);
}
