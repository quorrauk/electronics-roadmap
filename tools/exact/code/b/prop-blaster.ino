// Prop blaster: pull the trigger for a light flash, a kick (vibration), a sound and an infrared "shot" that
// another blaster can detect as a hit. An OLED shows your ammo; press RELOAD for a fresh magazine.
// Board: XIAO ESP32-S3 (or C6). Libraries: Adafruit NeoPixel, Adafruit SSD1306, Adafruit GFX.
// Online, the DFPlayer sound is a buzzer and a HIT button stands in for being shot.
#define ONLINE_PROTOTYPE 1

#include <Adafruit_NeoPixel.h>
#include <Adafruit_SSD1306.h>
#include <Wire.h>

const int TRIGGER = D0, RELOAD = D1, MUZZLE = D2, KICK = D3, IR_LED = D9, IR_IN = D8, BUZZ = D6;
const int MAG = 12;
Adafruit_NeoPixel muzzle(7, MUZZLE, NEO_GRB + NEO_KHZ800);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

int ammo = MAG, hits = 0;
bool safety = false;

void dfPlay(int track) {
#if !ONLINE_PROTOTYPE
  uint8_t f[10] = { 0x7E, 0xFF, 0x06, 0x03, 0x00, 0x00, (uint8_t)track, 0, 0, 0xEF };
  int16_t sum = 0; for (int i = 1; i < 7; i++) sum -= f[i];
  f[7] = sum >> 8; f[8] = sum & 0xFF;
  Serial1.write(f, 10);
#endif
}

void screen(const char *msg) {
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setTextSize(3); oled.setCursor(0, 0); oled.printf("%2d", ammo);
  oled.setTextSize(1); oled.setCursor(40, 4); oled.print("/"); oled.print(MAG);
  for (int i = 0; i < ammo; i++) oled.fillRect(70 + (i % 6) * 9, 2 + (i / 6) * 10, 6, 8, SSD1306_WHITE);   // bullet icons
  oled.setCursor(0, 34); oled.printf("Hits taken: %d", hits);
  oled.setCursor(0, 50); oled.print(msg);
  oled.display();
}

// Infrared shot: a 38 kHz flash lasting 6 ms. IR receivers only respond to light flickering at 38 kHz,
// which is why TV remotes don't get confused by sunlight. Our "code" is just the length of the burst.
void irShot() {
  ledcWriteTone(IR_LED, 38000);
  ledcWrite(IR_LED, 128);                          // 50 % duty = the brightest flicker
  delayMicroseconds(6000);
  ledcWrite(IR_LED, 0);
}

void fire() {
  if (ammo == 0) { dfPlay(3); tone(BUZZ, 120, 60); screen("Empty! RELOAD"); return; }
  ammo--;
  dfPlay(1);
  digitalWrite(KICK, HIGH);                        // vibration motor on
  irShot();
  for (int f = 0; f < 6; f++) {                    // flash: white then fading orange
    float k = 1 - f / 6.0;
    for (int i = 0; i < 7; i++) muzzle.setPixelColor(i, 255 * k, (f == 0 ? 255 : 120) * k, (f == 0 ? 255 : 20) * k);
    muzzle.show();
#if ONLINE_PROTOTYPE
    tone(BUZZ, 2000 - f * 300);
#endif
    delay(20);
  }
  noTone(BUZZ);
  digitalWrite(KICK, LOW);
  muzzle.clear(); muzzle.show();
  screen("Bang!");
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIGGER, INPUT_PULLUP);
  pinMode(RELOAD, INPUT_PULLUP);
  pinMode(IR_IN, INPUT_PULLUP);                    // the receiver pulls LOW while it sees 38 kHz
  pinMode(KICK, OUTPUT);
  ledcAttach(IR_LED, 38000, 8);
  muzzle.begin();
  Wire.begin();
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
#if !ONLINE_PROTOTYPE
  Serial1.begin(9600, SERIAL_8N1, D7, D10);        // DFPlayer TX -> D7, RX -> D10 (through 1k)
#endif
  screen("Ready");
}

bool trigWas = false, relWas = false;
void loop() {
  bool trig = digitalRead(TRIGGER) == LOW, rel = digitalRead(RELOAD) == LOW;
  if (trig && !trigWas) fire();                    // one shot per pull: semi-automatic
  if (rel && !relWas) { ammo = MAG; dfPlay(2); tone(BUZZ, 600, 80); screen("Reloaded"); }
  trigWas = trig; relWas = rel;

  // Being hit: measure how long the receiver's output stays LOW. 4-8 ms = another blaster's shot.
  if (digitalRead(IR_IN) == LOW) {
    unsigned long start = micros();
    while (digitalRead(IR_IN) == LOW && micros() - start < 20000) {}
    unsigned long len = micros() - start;
    bool isShot = len > 4000 && len < 8000;
#if ONLINE_PROTOTYPE
    isShot = len > 200;                            // online the HIT button gives a long LOW instead
#endif
    if (isShot) {
      hits++;
      for (int i = 0; i < 7; i++) muzzle.setPixelColor(i, 255, 0, 0);
      muzzle.show(); tone(BUZZ, 200, 300); dfPlay(4);
      screen("HIT!");
      delay(500);                                   // a short "stunned" time
      muzzle.clear(); muzzle.show();
    }
  }
  delay(5);
}
