// Light blade: an LED blade that ignites with a rising hum, hums louder and higher as you swing it, flashes
// white on a hit ("clash"), and retracts tip-first when you press the button again.
// Board: XIAO ESP32-S3. Libraries: Adafruit NeoPixel, Adafruit MPU6050. Sound: a buzzer online, an I2S amp
// (MAX98357A) and speaker for real.
// Online the blade is a short strip; the knob picks the colour.
#define ONLINE_PROTOTYPE 1
#include <Adafruit_NeoPixel.h>
#include <Adafruit_MPU6050.h>
#include <Wire.h>
#if !ONLINE_PROTOTYPE
  #include <ESP_I2S.h>
  I2SClass amp;
#endif

const int BLADE_PIN = D0, BTN = D1, KNOB = D2, BUZZ = D3;
#if ONLINE_PROTOTYPE
const int LEN = 16;
const float CLASH_G = 1.8;          // Wokwi's sliders only go to 2 G
#else
const int LEN = 120;                // e.g. two 60-LED strips back to back in a 1 m polycarbonate tube
const float CLASH_G = 6;            // a real hit is a sudden spike of 6 G or more
#endif
Adafruit_NeoPixel blade(LEN, BLADE_PIN, NEO_GRB + NEO_KHZ800);
Adafruit_MPU6050 imu;
bool lit = false;
uint8_t R, G, B;
float hum = 0;                      // how hard you're swinging, smoothed

void pickColour() {                 // the knob sweeps round the colour wheel
  uint32_t c = blade.ColorHSV(analogRead(KNOB) * 16, 255, 255);
  R = c >> 16; G = c >> 8; B = c;
}

// Sound: a low base hum (about 90 Hz) that rises in pitch and volume with swing speed
void sound(float swing, bool clash) {
#if ONLINE_PROTOTYPE
  if (!lit) { noTone(BUZZ); return; }
  tone(BUZZ, clash ? 1500 : 110 + swing * 60);
#else
  static float phase = 0;
  int16_t buf[128];
  float f = clash ? 900 : 90 + swing * 40, vol = lit ? 2000 + swing * 1500 : 0;
  for (int i = 0; i < 128; i++) {
    phase += 2 * PI * f / 16000;
    buf[i] = vol * (sin(phase) + 0.3 * sin(phase * 2.01)) + (clash ? random(-4000, 4000) : 0);
  }
  amp.write((uint8_t *)buf, sizeof(buf));
#endif
}

void ignite(bool on) {
  pickColour();
  Serial.println(on ? "Ignite" : "Retract");
  for (int i = 0; i < LEN; i++) {
    int n = on ? i : LEN - 1 - i;                     // out from the hilt, back from the tip
    blade.setPixelColor(n, on ? blade.Color(R, G, B) : 0);
    blade.show();
#if ONLINE_PROTOTYPE
    tone(BUZZ, on ? 200 + i * 40 : 800 - i * 40);
#endif
    delay(on ? 400 / LEN : 300 / LEN);
  }
  noTone(BUZZ);
  lit = on;
}

void setup() {
  Serial.begin(115200);
  pinMode(BTN, INPUT_PULLUP);
  blade.begin(); blade.setBrightness(ONLINE_PROTOTYPE ? 200 : 90);   // 120 LEDs at full white would pull 7 A!
  Wire.begin(); imu.begin();
  imu.setAccelerometerRange(MPU6050_RANGE_16_G);      // hits are big: don't let them max out
#if !ONLINE_PROTOTYPE
  amp.setPins(D7, D8, D9);      // BCLK, LRC, DIN: D4/D5 are taken by the motion sensor's I2C
  amp.begin(I2S_MODE_STD, 16000, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO);
#endif
}

bool was = false;
void loop() {
  bool down = digitalRead(BTN) == LOW;
  if (down && !was) ignite(!lit);
  was = down;

  sensors_event_t a, g, t; imu.getEvent(&a, &g, &t);
  float spin = sqrt(g.gyro.x * g.gyro.x + g.gyro.y * g.gyro.y + g.gyro.z * g.gyro.z);   // rad/s
  float jolt = sqrt(a.acceleration.x * a.acceleration.x + a.acceleration.y * a.acceleration.y + a.acceleration.z * a.acceleration.z) / 9.81;
  hum += (spin - hum) * 0.2;                          // smooth it so the hum doesn't jitter
  bool clash = lit && jolt > CLASH_G;                 // a sudden spike = it hit something

  if (lit) {
    if (clash) { blade.fill(blade.Color(255, 255, 255)); Serial.println("CLASH"); }
    else {
      for (int i = 0; i < LEN; i++) {                 // a gentle shimmer, brighter while swinging
        float k = 0.75 + 0.25 * sin(millis() / 60.0 + i * 0.5) + min(hum * 0.05f, 0.25f);
        k = min(k, 1.0f);
        blade.setPixelColor(i, blade.Color(R * k, G * k, B * k));
      }
    }
    blade.show();
  }
  sound(min(hum, 10.0f), clash);
  delay(clash ? 60 : 8);
}
