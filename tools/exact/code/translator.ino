// Pet 'translator': a collar tag guesses what your pet is doing from how it moves,
// and a base near you says something silly about it.
// Boards: tag = XIAO ESP32-C6 + MPU6050; base = any ESP32 + DFPlayer Mini + speaker. ESP32 core 3.x
// Libraries: Adafruit MPU6050, Adafruit SSD1306 + GFX (online screen), DFRobotDFPlayerMini (base)
// Online: one board does both, and a knob chooses what the pretend pet is doing.

#define ONLINE_PROTOTYPE 1
#define ROLE_TAG 1           // real build: 1 = the collar tag, 0 = the base with the speaker

#include <Wire.h>
#include <WiFi.h>
#include <esp_now.h>
#include <Adafruit_MPU6050.h>
#if ONLINE_PROTOTYPE
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 screen(128, 64, &Wire, -1);
const int PET_KNOB = D0, BUZZER_PIN = D3;
#else
#include <DFRobotDFPlayerMini.h>
DFRobotDFPlayerMini player;  // SD card folder /mp3: 0011.mp3-0013.mp3 for activity 1, 0021-0023 for 2, ...
#endif

enum Activity { RESTING, WALKING, ZOOMIES, SHAKE, SCRATCH };
const char *NAMES[] = { "RESTING", "WALKING", "ZOOMIES", "SHAKE", "SCRATCH" };
const char *LINES[5][3] = {
  { "Do not disturb. Napping.", "I am a loaf.", "Wake me for treats only." },
  { "Patrolling the area.", "Sniff report: excellent.", "Just a casual stroll." },
  { "I HAVE NO BRAKES", "ZOOM ZOOM ZOOM", "Can't stop. Won't stop." },
  { "Shaking off the bad vibes.", "That's better.", "Did I get you wet?" },
  { "Itchy. So itchy.", "Just the left ear. Always.", "Scratch report: ongoing." } };

Adafruit_MPU6050 imu;
const int RATE = 50, WINDOW = 100;           // 50 readings a second, judged every 2 seconds
float mag[WINDOW], spin[WINDOW];
int n = 0;
struct Msg { char magic[4]; uint8_t activity; };
uint8_t BROADCAST[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };
volatile int heard = -1;

// ---------- Reading movement ----------
void readMotion(float &g, float &degPerSec) {
#if ONLINE_PROTOTYPE
  // Pretend pet: the knob chooses the activity, and we make movement that looks like it
  int doing = analogRead(PET_KNOB) * 5 / 4096;
  float t = millis() / 1000.0, noise = random(-20, 21) / 1000.0;
  float wave[] = { 0, 0.3f * sinf(2 * PI * 2 * t), 1.1f * sinf(2 * PI * 3 * t), 1.5f * sinf(2 * PI * 5 * t), 0.35f * sinf(2 * PI * 8 * t) };
  float turn[] = { 2, 20, 90, 700, 120 };
  g = 1 + wave[doing] + noise;
  degPerSec = turn[doing] * fabsf(sinf(2 * PI * 4 * t)) + random(0, 5);
#else
  sensors_event_t a, gy, temp;
  imu.getEvent(&a, &gy, &temp);
  g = sqrt(a.acceleration.x * a.acceleration.x + a.acceleration.y * a.acceleration.y + a.acceleration.z * a.acceleration.z) / 9.81;
  degPerSec = sqrt(gy.gyro.x * gy.gyro.x + gy.gyro.y * gy.gyro.y + gy.gyro.z * gy.gyro.z) * 180 / PI;
#endif
}

// ---------- Guessing the activity from 2 seconds of movement ----------
Activity classify() {
  float mean = 0, peakSpin = 0;
  for (int i = 0; i < WINDOW; i++) { mean += mag[i]; peakSpin = max(peakSpin, spin[i]); }
  mean /= WINDOW;
  float var = 0;
  int crossings = 0;
  for (int i = 0; i < WINDOW; i++) {
    var += (mag[i] - mean) * (mag[i] - mean);
    if (i && (mag[i] - mean) * (mag[i - 1] - mean) < 0) crossings++;   // wiggles through the middle
  }
  float wobble = sqrt(var / WINDOW);            // standard deviation: how much it moves, in g
  float hz = crossings / 2.0 / (WINDOW / (float)RATE);
  Serial.printf("wobble %.2f g, %.1f Hz, spin %.0f deg/s -> ", wobble, hz, peakSpin);
  if (wobble < 0.05) return RESTING;
  if (peakSpin > 400) return SHAKE;             // a fast twist of the whole body
  if (hz > 6 && wobble < 0.4) return SCRATCH;   // small, fast, rhythmic
  if (wobble > 0.5) return ZOOMIES;
  return WALKING;
}

// ---------- Saying something ----------
void say(int activity) {
  const char *line = LINES[activity][random(0, 3)];
  Serial.printf("%s: \"%s\"\n", NAMES[activity], line);
#if ONLINE_PROTOTYPE
  screen.clearDisplay();
  screen.setTextColor(SSD1306_WHITE);
  screen.setTextSize(2); screen.setCursor(0, 0); screen.print(NAMES[activity]);
  screen.setTextSize(1); screen.setCursor(0, 24); screen.print(line);
  screen.display();
  tone(BUZZER_PIN, 600 + activity * 150, 120);
#else
  player.playMp3Folder((activity + 1) * 10 + random(1, 4));   // e.g. 0031.mp3 for zoomies, line 1
#endif
}

void onReceive(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
  if (len == sizeof(Msg) && !memcmp(data, "PETX", 4)) heard = ((Msg *)data)->activity;
}

void setup() {
  Serial.begin(115200);
  Wire.begin();
  randomSeed(esp_random());
#if ONLINE_PROTOTYPE
  analogReadResolution(12);
  screen.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  screen.setTextWrap(true);
#else
  WiFi.mode(WIFI_STA);
  esp_now_init();
  esp_now_peer_info_t peer = {};
  memcpy(peer.peer_addr, BROADCAST, 6);
  esp_now_add_peer(&peer);
  esp_now_register_recv_cb(onReceive);
#if ROLE_TAG
  if (!imu.begin()) Serial.println("MPU6050 not found");
  imu.setAccelerometerRange(MPU6050_RANGE_8_G);
  imu.setGyroRange(MPU6050_RANGE_1000_DEG);
#else
  Serial1.begin(9600, SERIAL_8N1, D7, D6);
  if (!player.begin(Serial1)) Serial.println("DFPlayer not found");
  player.volume(20);
#endif
#endif
}

void loop() {
#if !ONLINE_PROTOTYPE && !ROLE_TAG
  if (heard >= 0) { say(heard); heard = -1; }  // the base just listens and talks
  delay(20);
  return;
#endif
  static unsigned long next = 0;
  static int last = -1, candidate = -1;
  if (millis() < next) return;
  next = millis() + 1000 / RATE;
  readMotion(mag[n], spin[n]);
  if (++n < WINDOW) return;
  n = 0;
  int now = classify();
  Serial.println(NAMES[now]);
  if (now == candidate && now != last) {        // the same guess twice in a row: believe it
    last = now;
#if ONLINE_PROTOTYPE
    say(now);
#else
    Msg m = { { 'P', 'E', 'T', 'X' }, (uint8_t)now };
    esp_now_send(BROADCAST, (uint8_t *)&m, sizeof(m));
#endif
  }
  candidate = now;
}
