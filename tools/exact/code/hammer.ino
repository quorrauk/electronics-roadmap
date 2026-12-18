// Storm hammer: lightning in the head, a rumble when you raise it, a thunder crack when you strike.
// Optional: an electromagnet holds it to a steel plate until your fingerprint lets it go.
// Board: Seeed XIAO ESP32-S3 (or XIAO ESP32-C6), ESP32 core 3.x
// Libraries: Adafruit NeoPixel, Adafruit MPU6050; real build: DFRobotDFPlayerMini (+ Adafruit Fingerprint for the lock)

#define ONLINE_PROTOTYPE 1
#define HAS_LOCK 0           // 1 = fitted the electromagnet and fingerprint sensor

#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_NeoPixel.h>
#if !ONLINE_PROTOTYPE
#include <DFRobotDFPlayerMini.h>
DFRobotDFPlayerMini player;     // SD card: 0001.mp3 rumble, 0002.mp3 thunder crack, 0003.mp3 power-up
#endif
#if HAS_LOCK
#include <Adafruit_Fingerprint.h>
Adafruit_Fingerprint finger(&Serial2);   // fingerprint sensor on D0 (its TX) and D1 (its RX)
const int MAGNET_PIN = D9;       // MOSFET gate. HIGH = magnet on
#endif

// ---------- Pins and settings ----------
const int LEDS_PIN = D2, LEDS = 16;
const int BUZZER_PIN = D3;       // online stand-in for the sound player
#if ONLINE_PROTOTYPE
const int STRIKE_BUTTON = D1;    // online stand-in for a real strike
#else
const int PLAYER_RX = D7, PLAYER_TX = D6;
#endif
const float RAISED_G = 0.8;      // handle pointing up: at least 0.8 g along the handle's axis
const float STRIKE_G = 3.0;      // a strike: a jolt of more than 3 g

Adafruit_MPU6050 imu;
Adafruit_NeoPixel head(LEDS, LEDS_PIN, NEO_GRB + NEO_KHZ800);

enum Mood { CALM, RAISED, STRIKE };
Mood mood = CALM;
unsigned long moodStart = 0, nextBolt = 0, raisedSince = 0;
int flashesLeft = 0;
unsigned long flashEnd = 0, nextFlash = 0;

void sound(int track, int hz) {
#if ONLINE_PROTOTYPE
  tone(BUZZER_PIN, hz, 300);
#else
  player.play(track);
#endif
}

void setMood(Mood m) { mood = m; moodStart = millis(); Serial.println(m == CALM ? "CALM" : m == RAISED ? "RAISED" : "STRIKE"); }

// Start a lightning bolt: a few quick flashes
void bolt(int flashes) { flashesLeft = flashes; nextFlash = millis(); }

void drawStorm(unsigned long now) {
  for (int i = 0; i < LEDS; i++) {                       // dark blue clouds, gently flickering
    int b = (mood == CALM ? 8 : 20) + random(0, 6);
    head.setPixelColor(i, head.Color(0, b / 3, b));
  }
  if (flashesLeft && now >= nextFlash) {                 // start the next flash
    flashesLeft--;
    flashEnd = now + random(30, 90);
    nextFlash = flashEnd + random(40, 130);
  }
  if (now < flashEnd) {                                  // during a flash: light a random patch
    int start = random(0, LEDS), len = mood == STRIKE ? LEDS : random(3, 8);
    for (int i = 0; i < len; i++) head.setPixelColor((start + i) % LEDS, head.Color(200, 210, 255));
  }
}

void setup() {
  Serial.begin(115200);
  Wire.begin();
  if (!imu.begin()) Serial.println("MPU6050 not found");
  imu.setAccelerometerRange(MPU6050_RANGE_8_G);
  head.begin();
  head.setBrightness(120);
#if ONLINE_PROTOTYPE
  pinMode(STRIKE_BUTTON, INPUT_PULLUP);
#else
  Serial1.begin(9600, SERIAL_8N1, PLAYER_RX, PLAYER_TX);
  if (!player.begin(Serial1)) Serial.println("DFPlayer not found: check the SD card and wiring");
  player.volume(25);
#endif
#if HAS_LOCK
  pinMode(MAGNET_PIN, OUTPUT);
  digitalWrite(MAGNET_PIN, HIGH);                        // locked to the plate
  Serial2.begin(57600, SERIAL_8N1, D0, D1);
  finger.begin(57600);
  if (!finger.verifyPassword()) Serial.println("Fingerprint sensor not found");
#endif
  sound(3, 400);
  bolt(3);
}

void loop() {
  unsigned long now = millis();
  sensors_event_t a, g, temp;
  imu.getEvent(&a, &g, &temp);
  float along = a.acceleration.x / 9.81;                 // g along the handle (x points to the head)
  float total = sqrt(a.acceleration.x * a.acceleration.x + a.acceleration.y * a.acceleration.y + a.acceleration.z * a.acceleration.z) / 9.81;
#if ONLINE_PROTOTYPE
  bool struck = digitalRead(STRIKE_BUTTON) == LOW;
#else
  bool struck = total > STRIKE_G;
#endif

  if (struck && mood != STRIKE) { setMood(STRIKE); bolt(4); sound(2, 120); }
  switch (mood) {
    case CALM:
      if (along > RAISED_G) { if (!raisedSince) raisedSince = now; } else raisedSince = 0;
      if (raisedSince && now - raisedSince > 500) { setMood(RAISED); sound(1, 90); }   // held up for 0.5 s
      if (!flashesLeft && now > nextBolt) { bolt(random(2, 4)); nextBolt = now + random(4000, 9000); }
      break;
    case RAISED:                                         // the storm builds
      if (!flashesLeft && now > nextBolt) { bolt(random(2, 5)); nextBolt = now + random(500, 1500); }
      if (along < RAISED_G - 0.3) { setMood(CALM); raisedSince = 0; }
      break;
    case STRIKE:
      if (now - moodStart > 1500) setMood(CALM);
      break;
  }

#if HAS_LOCK
  if (finger.getImage() == FINGERPRINT_OK && finger.image2Tz() == FINGERPRINT_OK && finger.fingerFastSearch() == FINGERPRINT_OK) {
    Serial.println("Worthy! Releasing for 5 seconds");
    digitalWrite(MAGNET_PIN, LOW);
    bolt(5); sound(3, 600);
    unsigned long until = millis() + 5000;
    while (millis() < until) { head.clear(); drawStorm(millis()); head.show(); delay(15); }
    digitalWrite(MAGNET_PIN, HIGH);
  }
#endif

  drawStorm(now);
  head.show();
  delay(15);
}
