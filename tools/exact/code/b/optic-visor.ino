// Ruby-lens "optic blast" visor: a bright red LED bar behind a red lens. Hold the button to charge (glow and hum
// build up), release to fire a full-power blast with a sound and a shutter that snaps open. The knob sets
// the beam power.
// Board: XIAO ESP32-S3 or C6. Library: ESP32Servo. Sound from a DFPlayer Mini (a buzzer online).
#define ONLINE_PROTOTYPE 1
#include <ESP32Servo.h>

const int BEAM = D1;          // MOSFET gate for the LED bar (an LED online)
const int FIRE = D0, KNOB = D2, SHUTTER = D3, BUZZ = D6;
Servo shutter;
const int SHUT = 10, OPEN_ = 80;

void dfPlay(int track) {
#if !ONLINE_PROTOTYPE
  uint8_t f[10] = { 0x7E, 0xFF, 0x06, 0x03, 0x00, 0x00, (uint8_t)track, 0, 0, 0xEF };
  int16_t sum = 0; for (int i = 1; i < 7; i++) sum -= f[i];
  f[7] = sum >> 8; f[8] = sum & 0xFF; Serial1.write(f, 10);
#endif
}

void setup() {
  Serial.begin(115200);
  pinMode(FIRE, INPUT_PULLUP);
  ledcAttach(BEAM, 20000, 10);           // 10-bit PWM (0-1023) for smooth dim glows; 20 kHz so it never flickers on camera
  shutter.attach(SHUTTER, 500, 2500); shutter.write(SHUT);
#if !ONLINE_PROTOTYPE
  Serial1.begin(9600, SERIAL_8N1, D7, D8);
#endif
}

void loop() {
  float power = 0.3 + 0.7 * analogRead(KNOB) / 4095.0;   // never below 30 %, so a blast always looks like one
  ledcWrite(BEAM, 15);                                    // a faint idle glow behind the lens

  if (digitalRead(FIRE) == LOW) {
    Serial.println("Charging...");
    dfPlay(1);
    unsigned long start = millis();
    while (digitalRead(FIRE) == LOW) {                    // charge: up to 1.5 s, glow and pitch rise
      float k = min((millis() - start) / 1500.0, 1.0);
      ledcWrite(BEAM, 15 + 200 * k * power);
#if ONLINE_PROTOTYPE
      tone(BUZZ, 300 + 900 * k);
#endif
      delay(10);
    }
    float charge = min((millis() - start) / 1500.0, 1.0);
    if (charge < 0.3) { Serial.println("Fizzle (charge longer)"); noTone(BUZZ); return; }
    Serial.printf("BLAST at %.0f%% power\n", charge * power * 100);
    shutter.write(OPEN_);
    dfPlay(2);
    unsigned long blast = 300 + 900 * charge;             // a longer charge = a longer blast
    unsigned long b0 = millis();
    while (millis() - b0 < blast) {                       // full power with a fast shimmer
      ledcWrite(BEAM, 1023 * power * (0.85 + 0.15 * (random(100) / 100.0)));
#if ONLINE_PROTOTYPE
      tone(BUZZ, 1800 - (millis() - b0) * 1000 / blast);
#endif
      delay(8);
    }
    noTone(BUZZ);
    for (int k = 1023; k > 15; k -= 20) { ledcWrite(BEAM, k * power); delay(10); }   // fade out
    shutter.write(SHUT);
  }
  delay(10);
}
