// Steampunk gauge bracer: real moving needles show temperature, battery and heart rate,
// and glowing "valves" flicker like gas lamps. Board: XIAO ESP32-S3. Libraries: ESP32Servo, Adafruit NeoPixel,
// plus SparkFun MAX3010x for the real heart sensor. Online (Wokwi): three knobs stand in for the three readings.
#define ONLINE_PROTOTYPE 1
#include <ESP32Servo.h>
#include <Adafruit_NeoPixel.h>
#include <Wire.h>
#if !ONLINE_PROTOTYPE
  #include <MAX30105.h>
  #include <heartRate.h>
  MAX30105 pulse;
#endif

const int NEEDLE_PIN[3] = { D6, D7, D8 };          // temperature, battery, heart
const int KNOB[3] = { D0, D1, D2 };                // online stand-ins
const int VALVE_PIN = D3, NUM_VALVES = 3;
const int VBAT_PIN = D9;                           // real: battery through a 100k/100k divider

Servo needle[3];
Adafruit_NeoPixel valves(NUM_VALVES, VALVE_PIN, NEO_GRB + NEO_KHZ800);
float shown[3] = { 90, 90, 90 };                   // where each needle points now (degrees)
int bpm = 0;

// Each gauge: the reading at the left end and the right end of the dial. 160 degrees of swing, 10..170.
const float LO[3] = { 10, 3.3, 40 }, HI[3] = { 35, 4.2, 160 };
const char *NAME[3] = { "temp C", "battery V", "heart bpm" };

#if !ONLINE_PROTOTYPE
float sht40() {                                    // the raw SHT40 read from the SMD breakout build
  Wire.beginTransmission(0x44); Wire.write(0xFD); Wire.endTransmission();
  delay(10);
  if (Wire.requestFrom((uint8_t)0x44, (uint8_t)6) != 6) return NAN;
  uint8_t b[6]; for (auto &x : b) x = Wire.read();
  return -45 + 175.0 * ((b[0] << 8) | b[1]) / 65535;
}
#endif

float reading(int i) {
#if ONLINE_PROTOTYPE
  return LO[i] + (HI[i] - LO[i]) * analogRead(KNOB[i]) / 4095.0;
#else
  if (i == 0) return sht40();
  if (i == 1) return analogReadMilliVolts(VBAT_PIN) * 2 / 1000.0;
  return bpm;
#endif
}

void setup() {
  Serial.begin(115200);
  Wire.begin();
  for (int i = 0; i < 3; i++) { needle[i].setPeriodHertz(50); needle[i].attach(NEEDLE_PIN[i], 500, 2500); }
  valves.begin();
#if !ONLINE_PROTOTYPE
  pulse.begin(Wire, I2C_SPEED_FAST); pulse.setup(); pulse.setPulseAmplitudeRed(0x0A);
#endif
}

unsigned long lastRead = 0, lastBeat = 0;
void loop() {
#if !ONLINE_PROTOTYPE
  long ir = pulse.getIR();                         // heart rate needs checking very often, so it's outside the timer
  if (ir > 50000 && checkForBeat(ir)) { long gap = millis() - lastBeat; lastBeat = millis(); if (gap > 300 && gap < 1500) bpm = 60000 / gap; }
#endif
  if (millis() - lastRead > 100) {
    lastRead = millis();
    for (int i = 0; i < 3; i++) {
      float v = reading(i);
      if (isnan(v)) continue;
      float target = 10 + 160 * constrain((v - LO[i]) / (HI[i] - LO[i]), 0, 1);
      shown[i] += (target - shown[i]) * 0.15;      // needles swing over smoothly, with a little "weight"
      needle[i].write(180 - shown[i]);             // servos turn the other way to a dial: flip it
    }
    static int n = 0;
    if (++n % 10 == 0) Serial.printf("%.1f %s, %.2f %s, %.0f %s\n", reading(0), NAME[0], reading(1), NAME[1], reading(2), NAME[2]);
  }
  for (int i = 0; i < NUM_VALVES; i++) {           // gas-lamp flicker: warm orange with random dips
    int f = 120 + random(0, 100) - (random(0, 20) == 0 ? 80 : 0);
    valves.setPixelColor(i, valves.Color(f, f * 0.45, f * 0.08));
  }
  valves.show();
  delay(30);
}
