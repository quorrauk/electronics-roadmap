// Reports the light level over MQTT and obeys a lamp command. The protocol is written out here, with no library.
// Board: XIAO ESP32-S3. A light sensor or a potentiometer on A0. LED with 330 ohm on D2.

#include <WiFi.h>

const char* WIFI = "Wokwi-GUEST";                 // in Wokwi. At home: your network
const char* PASS = "";
const char* BROKER = "test.mosquitto.org";        // a public test broker: everyone can read along!
char base[32];                                    // roadmap/ and a random number, so that you don't meet others
const int LAMP = D2;

WiFiClient net;
uint8_t packet[200]; int at = 0;

void put(uint8_t b) { if (at < (int)sizeof packet) packet[at++] = b; }
void putText(const char* s) { int n = strlen(s); put(n >> 8); put(n & 255); while (*s) put(*s++); }
void sendPacket(uint8_t type) {                   // type, length (7 bits a byte), then the rest
  net.write(type);
  int n = at;
  do { uint8_t b = n % 128; n /= 128; net.write((uint8_t)(n ? b | 128 : b)); } while (n);
  net.write(packet, at);
  at = 0;
}

void publish(const char* topic, const char* message, bool keep) {
  putText(topic);
  while (*message) put(*message++);
  sendPacket(0x30 | (keep ? 1 : 0));
}

bool connectBroker() {
  if (!net.connect(BROKER, 1883)) return false;
  char id[24], status[48];
  snprintf(id, sizeof id, "xiao-%lu", (unsigned long)random(1000000));
  snprintf(status, sizeof status, "%s/status", base);
  putText("MQTT"); put(4);                        // version 3.1.1
  put(0x02 | 0x04 | 0x20);                        // a fresh start, with a last will that is kept
  put(0); put(30);                                // if I'm silent for 45 s (1.5 times 30), I'm dead
  putText(id); putText(status); putText("offline");
  sendPacket(0x10);
  unsigned long t0 = millis();
  while (net.available() < 4) { if (millis() - t0 > 5000) return false; delay(10); }
  net.read(); net.read(); net.read();
  if (net.read() != 0) return false;              // 0 means: welcome
  publish(status, "online", true);
  char lamp[48]; snprintf(lamp, sizeof lamp, "%s/lamp", base);
  put(0); put(1); putText(lamp); put(0);          // subscribe, message number 1, “at most once”
  sendPacket(0x82);
  return true;
}

void receive() {                                  // one packet, if there is one
  if (!net.available()) return;
  auto next = [] { unsigned long t0 = millis(); while (!net.available() && millis() - t0 < 1000) delay(1); return net.read(); };
  int type = next(); long n = 0; int shift = 0, b;
  do { b = next(); if (b < 0) return; n |= (long)(b & 127) << shift; shift += 7; } while ((b & 128) && shift < 28);
  char text[100]; int have = 0;
  for (long i = 0; i < n; i++) { int c = next(); if (c < 0) return; if (have < 99) text[have++] = c; }    // never more than fits
  text[have] = 0;
  if ((type & 0xF0) != 0x30 || have < 2) return;  // only messages matter here
  int topic = (uint8_t)text[0] << 8 | (uint8_t)text[1];
  if (topic > have - 2) return;
  const char* message = text + 2 + topic;
  Serial.printf("got: %s\n", message);
  if (!strcmp(message, "on")) digitalWrite(LAMP, HIGH);
  if (!strcmp(message, "off")) digitalWrite(LAMP, LOW);
}

void setup() {
  Serial.begin(115200);
  pinMode(LAMP, OUTPUT);
  snprintf(base, sizeof base, "roadmap/%06lx", (unsigned long)(ESP.getEfuseMac() >> 24 ^ esp_random()) & 0xFFFFFF);
  WiFi.begin(WIFI, PASS);
  while (WiFi.status() != WL_CONNECTED) delay(200);
  Serial.printf("Wi-Fi is up. My topics start with %s\n", base);
}

void loop() {
  static unsigned long wait = 1000, lastSent = 0, lastPing = 0;
  static int lastLight = -1000;
  if (!net.connected()) {
    if (connectBroker()) { Serial.println("connected to the broker"); wait = 1000; lastLight = -1000; }
    else {
      Serial.printf("no broker. Next try in %lu s\n", wait / 1000);
      net.stop(); delay(wait); wait = min(wait * 2, 60000UL);        // longer each time: don't hammer it
      return;
    }
  }
  receive();
  int light = analogRead(A0);
  if (millis() - lastSent > 2000 && (abs(light - lastLight) > 40 || millis() - lastSent > 60000)) {     // only if it changed
    char topic[48], message[12];
    snprintf(topic, sizeof topic, "%s/light", base); snprintf(message, sizeof message, "%d", light);
    publish(topic, message, true);
    Serial.printf("sent: %s = %s\n", topic, message);
    lastLight = light; lastSent = millis();
  }
  if (millis() - lastPing > 20000) { sendPacket(0xC0); lastPing = millis(); }     // “I'm still here”
  delay(5);
}
