// Heartbeat reactor: your chest reactor pulses in time with your real heartbeat.
// Board: XIAO ESP32-S3. Libraries: Adafruit NeoPixel, SparkFun MAX3010x (real sensor).
// Online, a knob sets the heart rate instead of the MAX30102.
#define ONLINE_PROTOTYPE 1

#include <Adafruit_NeoPixel.h>
#include <Wire.h>
#if !ONLINE_PROTOTYPE
  #include <MAX30105.h>
  #include <heartRate.h>
  MAX30105 sensor;
#endif

const int RING_PIN = D1, NUM = 24;
const int KNOB = D0;              // online: heart rate
Adafruit_NeoPixel ring(NUM, RING_PIN, NEO_GRB + NEO_KHZ800);

float bpm = 70;
unsigned long lastBeat = 0;
bool fingerOn = false;

// A real heartbeat is two thumps close together ("lub-dub"), then a rest.
// This shape gives the brightness over one beat: big pulse, small pulse, fade.
float beatShape(float x) {        // x = 0..1 through the beat
  float lub = exp(-pow((x - 0.05) / 0.05, 2));
  float dub = 0.6 * exp(-pow((x - 0.25) / 0.05, 2));
  return max(lub, dub);
}

void setup() {
  Serial.begin(115200);
  ring.begin();
  ring.setBrightness(120);
#if !ONLINE_PROTOTYPE
  Wire.begin();
  if (!sensor.begin(Wire, I2C_SPEED_FAST)) Serial.println("No MAX30102 found");
  sensor.setup();                         // default settings: fine for a finger or earlobe
  sensor.setPulseAmplitudeRed(0x0A);      // just enough red to show it's on
#endif
}

void loop() {
#if ONLINE_PROTOTYPE
  bpm = map(analogRead(KNOB), 0, 4095, 45, 160);
  fingerOn = true;
  if (millis() - lastBeat > 60000 / bpm) lastBeat = millis();   // make a beat at that rate
#else
  long ir = sensor.getIR();
  fingerOn = ir > 50000;                  // less infrared coming back = nothing on the sensor
  if (fingerOn && checkForBeat(ir)) {
    unsigned long gap = millis() - lastBeat;
    lastBeat = millis();
    float now = 60000.0 / gap;
    if (now > 40 && now < 200) bpm = bpm * 0.7 + now * 0.3;   // smooth, and ignore silly values
  }
#endif

  float x = (millis() - lastBeat) / (60000.0 / bpm);           // how far through this beat
  float k = fingerOn ? 0.15 + 0.85 * beatShape(min(x, 1.0f)) : 0.15 + 0.1 * sin(millis() / 600.0);
  // Faster heart = colour shifts from cool blue towards white-hot
  float hot = constrain((bpm - 60) / 80.0, 0, 1);
  for (int i = 0; i < NUM; i++) ring.setPixelColor(i, (40 + 215 * hot) * k, (150 + 80 * hot) * k, 255 * k);
  ring.show();

  static unsigned long p = 0;
  if (millis() - p > 1000) { p = millis(); Serial.printf("%s %.0f bpm\n", fingerOn ? "Heart" : "No finger,", bpm); }
  delay(10);
}
