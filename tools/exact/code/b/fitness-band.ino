// DIY fitness band: counts steps with a motion sensor, measures heart rate, shows both on a screen
// and sends them to your phone over Bluetooth LE (standard Heart Rate service, so fitness apps understand it).
// Board: XIAO ESP32-S3 (or ESP32-C6). Libraries: Adafruit MPU6050, Adafruit SSD1306, Adafruit GFX Library,
// plus SparkFun MAX3010x Pulse and Proximity Sensor Library for the real heart-rate sensor.
// Online (Wokwi): the MPU6050 works (shake it with the sliders); a knob stands in for heart rate, and no Bluetooth.
#define ONLINE_PROTOTYPE 1
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_SSD1306.h>
#if !ONLINE_PROTOTYPE
  #include <MAX30105.h>
  #include <heartRate.h>
  #include <BLEDevice.h>
  #include <BLEServer.h>
  #include <BLE2902.h>
  MAX30105 pulse;
  BLECharacteristic *hrChar;
#endif

const int KNOB = D0;                         // online stand-in for heart rate
Adafruit_MPU6050 imu;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

long steps = 0;
int bpm = 0;
float avgMag = 9.8;                          // slow average of acceleration size (about 1 g when still)
bool above = false;
unsigned long lastStep = 0;

// Step detection: walking makes the acceleration size swing above and below its average once per step.
void countSteps() {
  sensors_event_t a, g, t;
  imu.getEvent(&a, &g, &t);
  float mag = sqrt(a.acceleration.x * a.acceleration.x + a.acceleration.y * a.acceleration.y + a.acceleration.z * a.acceleration.z);
  avgMag = avgMag * 0.95 + mag * 0.05;       // follows slow changes (like tilting your wrist), not single steps
  unsigned long now = millis();
  if (!above && mag > avgMag + 1.5 && now - lastStep > 250) {   // a peak big enough, and not faster than 4 steps a second
    above = true;
    steps++;
    lastStep = now;
  }
  if (above && mag < avgMag) above = false;  // must come back down before the next step counts
}

void readHeart() {
#if ONLINE_PROTOTYPE
  bpm = 50 + analogRead(KNOB) * 100 / 4095;
#else
  static long lastBeat = 0;
  static float avg = 0;
  long ir = pulse.getIR();                   // infrared light reflected from your skin: it wobbles with each heartbeat
  if (ir < 50000) { bpm = 0; return; }       // no finger/wrist on the sensor
  if (checkForBeat(ir)) {                    // SparkFun's beat detector spots each wobble
    long gap = millis() - lastBeat;
    lastBeat = millis();
    float b = 60000.0 / gap;
    if (b > 40 && b < 200) { avg = avg ? avg * 0.7 + b * 0.3 : b; bpm = avg; }
  }
#endif
}

void draw() {
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("STEPS");
  oled.setTextSize(3); oled.setCursor(0, 12); oled.print(steps);
  oled.setTextSize(1); oled.setCursor(0, 44); oled.print("HEART");
  oled.setTextSize(2);
  oled.setCursor(40, 42); if (bpm) oled.print(bpm); else oled.print("--");
  if (bpm && millis() % (60000 / max(bpm, 1)) < 150) oled.fillCircle(110, 50, 6, SSD1306_WHITE);   // heart blinks in time
  else oled.drawCircle(110, 50, 6, SSD1306_WHITE);
  oled.display();
}

void setup() {
  Serial.begin(115200);
  Wire.begin();
  if (!imu.begin()) Serial.println("MPU6050 not found");
  imu.setAccelerometerRange(MPU6050_RANGE_4_G);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
#if !ONLINE_PROTOTYPE
  if (!pulse.begin(Wire, I2C_SPEED_FAST)) Serial.println("MAX30102 not found");
  pulse.setup();                             // default: all LEDs, 400 samples a second
  pulse.setPulseAmplitudeRed(0x0A);          // dim red: we only use infrared for the heart rate
  BLEDevice::init("Spark Band");
  BLEServer *server = BLEDevice::createServer();
  BLEService *svc = server->createService(BLEUUID((uint16_t)0x180D));          // the official Heart Rate service
  hrChar = svc->createCharacteristic(BLEUUID((uint16_t)0x2A37), BLECharacteristic::PROPERTY_NOTIFY);
  hrChar->addDescriptor(new BLE2902());
  svc->start();
  BLEDevice::getAdvertising()->addServiceUUID(BLEUUID((uint16_t)0x180D));
  BLEDevice::startAdvertising();
#endif
}

unsigned long lastDraw = 0;
void loop() {
  countSteps();
  readHeart();
  if (millis() - lastDraw > 200) {
    lastDraw = millis();
    draw();
#if !ONLINE_PROTOTYPE
    uint8_t msg[2] = { 0, (uint8_t)bpm };    // byte 0 = flags (0: heart rate is one byte), byte 1 = bpm
    hrChar->setValue(msg, 2);
    hrChar->notify();
#endif
    Serial.printf("steps %ld  bpm %d\n", steps, bpm);
  }
  delay(10);
}
