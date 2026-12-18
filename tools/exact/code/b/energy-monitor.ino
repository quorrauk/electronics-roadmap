// Energy monitor maths, online: see how an ESP32 turns a current clamp's wave into amps and watts.
// Board: XIAO ESP32-S3 in Wokwi. The real monitor runs the ESPHome file instead (it does the same maths).
// Wokwi has no current clamp, so the program makes the 50 Hz wave itself and the knob sets how much is switched on.
#define ONLINE_PROTOTYPE 1

const int CLAMP = D0;          // real: the clamp's signal (centred on 1.65 V)
const int KNOB = D1;           // online: "how many appliances are on"
const float VOLTS = 230.0;     // UK mains, nominal
const float AMPS_PER_VOLT = 30.0;   // SCT-013-030: 1 V out at 30 A

// One reading of the clamp's voltage, in volts, centred on 0
float sample(float t) {
#if ONLINE_PROTOTYPE
  float amps = analogRead(KNOB) / 4095.0 * 20.0;            // knob: 0 to 20 A
  float peakV = amps * 1.414 / AMPS_PER_VOLT;               // RMS -> peak, then amps -> clamp volts
  float noise = (random(-100, 100) / 100.0) * 0.003;        // a tiny bit of real-world fuzz
  return peakV * sin(2 * PI * 50 * t) + noise;              // 50 Hz: UK mains
#else
  return analogReadMilliVolts(CLAMP) / 1000.0 - 1.65;       // remove the 1.65 V mid-point
#endif
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  Serial.println("Turn the knob to switch 'appliances' on.");
}

void loop() {
  // Take samples for exactly 10 whole cycles (200 ms at 50 Hz), then work out the RMS.
  unsigned long start = micros();
  double sumSq = 0;
  int n = 0;
  while (micros() - start < 200000) {
    float v = sample((micros() - start) / 1e6);
    sumSq += v * v;
    n++;
  }
  float rmsV = sqrt(sumSq / n);
  float amps = rmsV * AMPS_PER_VOLT;
  if (amps < 0.05) amps = 0;                                // ignore noise when nothing is on
  float watts = amps * VOLTS * 0.95;                        // 0.95 = typical house power factor

  static double kWh = 0;
  kWh += watts * 0.2 / 3600.0 / 1000.0 * 5;                 // each loop is ~0.2 s (x5 so you can see it move)
  Serial.printf("%4d samples  %.3f V rms  %5.2f A  %5.0f W  %.4f kWh so far\n", n, rmsV, amps, watts, kWh);
  delay(800);
}
