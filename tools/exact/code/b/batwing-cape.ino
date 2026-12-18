// Bat-wing cape with LED veins: light pulses out along the "veins" from your shoulders like a heartbeat,
// and throbs with the music around you. Raise your arms (the wings) and the veins blaze.
// Board: XIAO ESP32-S3 Sense (microphone). Libraries: Adafruit NeoPixel, Adafruit MPU6050.
// Online a knob is the music and the MPU6050's tilt is your arm.
#define ONLINE_PROTOTYPE 1

#include <Adafruit_NeoPixel.h>
#include <Adafruit_MPU6050.h>
#include <Wire.h>
#if !ONLINE_PROTOTYPE
  #include <ESP_I2S.h>
  I2SClass mic;
#endif

const int LED_PIN = D1, KNOB = D0;
const int VEINS = 4, PER_VEIN = 6;          // 4 veins of 6 LEDs (online: a 24-LED ring)
Adafruit_NeoPixel leds(VEINS * PER_VEIN, LED_PIN, NEO_GRB + NEO_KHZ800);
Adafruit_MPU6050 imu;
float level = 0, peak = 0.05;

float loudness() {
#if ONLINE_PROTOTYPE
  return analogRead(KNOB) / 4095.0;
#else
  int16_t buf[256]; long sum = 0;
  size_t n = mic.readBytes((char *)buf, sizeof(buf)) / 2;
  for (size_t i = 0; i < n; i++) sum += abs(buf[i]);
  return n ? sum / (float)n / 3000.0 : 0;
#endif
}

float armRaised() {                         // 0 = arm down, 1 = arm up (sensor on the wrist end of the wing)
  sensors_event_t a, g, t;
  imu.getEvent(&a, &g, &t);
  return constrain(-a.acceleration.y / 9.8, 0, 1);   // y points along the arm: down = +1 g, up = -1 g
}

void setup() {
  Serial.begin(115200);
  leds.begin(); leds.setBrightness(90);
  Wire.begin();
  if (!imu.begin()) Serial.println("No MPU6050");
#if !ONLINE_PROTOTYPE
  mic.setPinsPdmRx(42, 41);
  mic.begin(I2S_MODE_PDM_RX, 16000, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO);
#endif
}

void loop() {
  float now = loudness();
  peak = max(peak * 0.995f, now);           // adapt to the room, like the LED cuffs
  float x = constrain(now / peak, 0, 1);
  level = x > level ? x : level * 0.9;
  float arms = armRaised();

  // A heartbeat pulse travels out from the shoulder (LED 0 of each vein) to the tip every 1.2 s
  float pulsePos = fmod(millis() / 1200.0, 1.0) * (PER_VEIN + 2);
  for (int v = 0; v < VEINS; v++)
    for (int i = 0; i < PER_VEIN; i++) {
      float pulse = max(0.0f, 1 - fabs(i - pulsePos));   // bright where the pulse is
      float k = 0.08 + 0.5 * pulse + 0.6 * level;        // base glow + travelling pulse + music
      k = k * (1 - arms) + 1.0 * arms;                   // arms up: the whole wing blazes
      k = constrain(k, 0, 1);
      leds.setPixelColor(v * PER_VEIN + i, 180 * k, 0, 30 * k + 60 * arms * k);   // blood red, purple when blazing
    }
  leds.show();
  delay(15);
}
