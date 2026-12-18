// Repulsor glove: open your hand to charge up (light rises, hum), flatten your palm forward to fire a blast.
// Board: XIAO ESP32-S3. Libraries: Adafruit NeoPixel, Adafruit MPU6050.
// Real sound comes from a DFPlayer Mini; online a buzzer stands in. The flex sensor is a knob online.
#define ONLINE_PROTOTYPE 1

#include <Adafruit_NeoPixel.h>
#include <Adafruit_MPU6050.h>
#include <Wire.h>

const int FLEX = D0;          // flex sensor on a finger (voltage divider), or the knob online
const int LED_PIN = D1;       // 7-LED jewel in the palm
const int BUZZ = D2;          // online only
const int NUM = 7;
Adafruit_NeoPixel palm(NUM, LED_PIN, NEO_GRB + NEO_KHZ800);
Adafruit_MPU6050 imu;

// ---- DFPlayer Mini: a tiny MP3 player that takes commands over serial ----
// Every command is 10 bytes: start, version, length, command, feedback, 2 data bytes, 2 checksum bytes, end.
void dfCommand(uint8_t cmd, uint16_t arg) {
#if !ONLINE_PROTOTYPE
  uint8_t f[10] = { 0x7E, 0xFF, 0x06, cmd, 0x00, (uint8_t)(arg >> 8), (uint8_t)arg, 0, 0, 0xEF };
  int16_t sum = 0;
  for (int i = 1; i < 7; i++) sum -= f[i];          // checksum = minus the sum of bytes 1..6
  f[7] = sum >> 8; f[8] = sum & 0xFF;
  Serial1.write(f, 10);
#endif
}
void playTrack(int n) { dfCommand(0x03, n); }       // plays /mp3/0001.mp3 etc. on the SD card
// Tracks: 1 = charge hum, 2 = blast, 3 = power down

enum State { IDLE, CHARGING, READY, FIRING, COOLDOWN };
State state = IDLE;
unsigned long since = 0;
void go(State s) { state = s; since = millis(); const char *n[] = { "IDLE", "CHARGING", "READY", "FIRING", "COOLDOWN" }; Serial.println(n[s]); }

float handOpen() {              // 0 = fist, 1 = fully open
  int raw = analogRead(FLEX);
  return constrain(map(raw, 1200, 3000, 0, 1000) / 1000.0, 0, 1);   // calibrate these two numbers for your sensor
}

float palmForward() {           // degrees: 0 = palm down, 90 = palm facing forward
  sensors_event_t a, g, t;
  imu.getEvent(&a, &g, &t);
  return atan2(a.acceleration.x, sqrt(a.acceleration.y * a.acceleration.y + a.acceleration.z * a.acceleration.z)) * 57.3;
}

void fill(uint8_t r, uint8_t g, uint8_t b) { for (int i = 0; i < NUM; i++) palm.setPixelColor(i, r, g, b); palm.show(); }

void setup() {
  Serial.begin(115200);
  palm.begin();
  Wire.begin();
  if (!imu.begin()) Serial.println("No MPU6050 found");
#if !ONLINE_PROTOTYPE
  Serial1.begin(9600, SERIAL_8N1, D7, D6);           // DFPlayer TX -> D7, DFPlayer RX -> D6 (through 1k)
  delay(500);
  dfCommand(0x06, 25);                               // volume 0..30
#endif
  go(IDLE);
}

void loop() {
  float open = handOpen();
  float tilt = palmForward();
  unsigned long t = millis() - since;

  switch (state) {
    case IDLE:
      fill(0, 2, 4);                                  // faint standby glow
      if (open > 0.8) { go(CHARGING); playTrack(1); }
      break;
    case CHARGING: {                                  // 1 second ramp up
      float k = min(t / 1000.0, 1.0);
      fill(40 * k, 120 * k, 255 * k);
#if ONLINE_PROTOTYPE
      tone(BUZZ, 200 + 400 * k);                      // rising whine
#endif
      if (open < 0.5) { go(IDLE); noTone(BUZZ); }     // closed hand: cancel
      else if (k >= 1) go(READY);
      break; }
    case READY:
      fill(60, 160, 255);
      if (open < 0.5) { go(IDLE); noTone(BUZZ); playTrack(3); }
      else if (tilt > 60) { go(FIRING); playTrack(2); }   // palm pushed forward: fire!
      break;
    case FIRING:                                      // 300 ms of full white, then fade
      if (t < 300) { fill(255, 255, 255);
#if ONLINE_PROTOTYPE
        tone(BUZZ, 1500 - t * 4);                     // falling "pew"
#endif
      } else { noTone(BUZZ); go(COOLDOWN); }
      break;
    case COOLDOWN: {                                  // glow fades over 1.5 s; can't fire again until it's done
      float k = 1 - min(t / 1500.0, 1.0);
      fill(255 * k, 120 * k, 40 * k);                 // orange: hot
      if (k <= 0) go(IDLE);
      break; }
  }
  delay(10);
}
