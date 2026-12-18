// Pressure-sensing paw pads: four force sensors in the paw's beans. Each press lights its bean and squeaks;
// a hard press gives a bigger sound. Pressing all four at once ("boop!") plays a special sound.
// Board: XIAO ESP32-S3 or C6. Library: Adafruit NeoPixel. Online slide pots stand in for the sensors.
#include <Adafruit_NeoPixel.h>

const int PADS[4] = { D0, D1, D2, D3 };       // each FSR in a divider with a 10 k resistor
const int LED_PIN = D6, BUZZ = D7;
Adafruit_NeoPixel beans(4, LED_PIN, NEO_GRB + NEO_KHZ800);
const int LIGHT = 600, HARD = 2500;            // readings for a light and a hard press: calibrate for your FSRs
const int NOTES[4] = { 880, 988, 1175, 1319 }; // each bean squeaks a different note
bool pressed[4];

void squeak(int pad, bool hard) {
  int f = NOTES[pad];
  if (hard) { for (int k = 0; k < 3; k++) { tone(BUZZ, f * 1.5); delay(40); tone(BUZZ, f); delay(40); } }
  else { tone(BUZZ, f); delay(60); tone(BUZZ, f * 1.25); delay(50); }
  noTone(BUZZ);
}

void setup() {
  Serial.begin(115200);
  beans.begin(); beans.setBrightness(80);
  analogReadResolution(12);
}

void loop() {
  int all = 0;
  for (int i = 0; i < 4; i++) {
    int v = analogRead(PADS[i]);
    bool now = v > LIGHT;
    if (now) all++;
    // Bean colour: soft pink when pressed lightly, hot pink when pressed hard
    float k = constrain((v - LIGHT) / float(HARD - LIGHT), 0, 1);
    beans.setPixelColor(i, now ? beans.Color(120 + 135 * k, 20, 60 + 40 * k) : beans.Color(8, 0, 4));
    if (now && !pressed[i]) {                     // the moment it's pressed, not all the time it's held
      delay(30);                                  // let the press finish, so we read how hard it really is
      bool hard = analogRead(PADS[i]) > HARD;
      Serial.printf("Bean %d %s\n", i + 1, hard ? "STOMP" : "tap");
      squeak(i, hard);
    }
    pressed[i] = now;
  }
  if (all == 4) {                                 // all four: boop!
    Serial.println("BOOP!");
    for (int f = 600; f < 2000; f += 60) { tone(BUZZ, f); delay(8); }
    noTone(BUZZ);
    while (analogRead(PADS[0]) > LIGHT) delay(10);    // wait for the paw to lift
  }
  beans.show();
  delay(15);
}
