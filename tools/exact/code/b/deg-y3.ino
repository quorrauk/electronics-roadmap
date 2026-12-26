// The balancing robot with a live page on your phone, and a few locks.
// Board: XIAO ESP32-S3
#include <Wire.h>
#include <WiFi.h>
#include <WebServer.h>

#define SIMULATE 1                              // 1: a pretend robot inside the board. 0: the real one.

const char *NETWORK = "balance-bot";
const char *PASSWORD = "change-me-please";      // 8 letters or more. Choose your own!

const float RATE = 200;                         // loops a second
const float STEPS_PER_CM = 34;                  // encoder steps for 1 cm of floor. Measure yours.
const float UPRIGHT = 0;                        // the lean, in degrees, at which it balances. Measure yours.
float K_LEAN = 0.12, K_FALL = 0.009, K_PLACE = 0.04, K_SPEED = 0.035;

const int LEFT1 = D0, LEFT2 = D1, RIGHT1 = D2, RIGHT2 = D3;                 // to the DRV8833
const int LEFT_A = D6, LEFT_B = D7, RIGHT_A = D8, RIGHT_B = D9;             // from the encoders
const uint8_t MPU = 0x68;

float lean = 0, falling = 0, place = 0, speed = 0, power = 0, goal = 0;     // degrees, degrees/s, cm, cm/s, -1 to 1, cm
bool running = false;
const char *why = "start";
bool wasDown = true;                            // after a stop it must lie down first, before it may start again

// ---------- the pretend robot ----------
float simLean = 0.03, simFall = 0, simPlace = 0, simSpeed = 0;              // radians, cm
void simulate(float dt) {
  static float idle = 0;
  idle = running ? 0 : idle + dt;
  if (idle > 2) { simLean = 0.03; simFall = simSpeed = 0; return; }         // a pretend hand holds it upright
  for (int i = 0; i < 5; i++) {
    float h = dt / 5, push = (power * 80 - simSpeed) / 0.06;
    simFall += (981 * sin(simLean) - push * cos(simLean)) / 10 * h;
    simLean += simFall * h; simSpeed += push * h; simPlace += simSpeed * h;
  }
  if (abs(simLean) > 1.2) { simLean = simLean > 0 ? 1.2 : -1.2; simFall = 0; }      // it lies on the floor
}

// ---------- the real one ----------
volatile long leftSteps = 0, rightSteps = 0;
void IRAM_ATTR leftTick()  { leftSteps  += digitalRead(LEFT_B)  ? 1 : -1; }
void IRAM_ATTR rightTick() { rightSteps += digitalRead(RIGHT_B) ? -1 : 1; }  // it's mounted the other way round
float gyroZero = 0;

void mpuWrite(uint8_t reg, uint8_t value) { Wire.beginTransmission(MPU); Wire.write(reg); Wire.write(value); Wire.endTransmission(); }

bool readMpu(float &fromGravity, float &turning) {
  Wire.beginTransmission(MPU); Wire.write(0x3B);
  if (Wire.endTransmission(false) != 0 || Wire.requestFrom(MPU, (uint8_t)14) != 14) return false;
  int16_t v[7];
  for (int i = 0; i < 7; i++) { v[i] = Wire.read() << 8; v[i] |= Wire.read(); }
  fromGravity = atan2(v[0], v[2]) * 180 / PI;                // x points forward, z points up
  turning = -v[5] / 65.5;                                    // y axis, 500 degrees/s range
  return true;
}

void motor(int pin1, int pin2, float p) {
  int duty = min(abs(p), 1.0f) * 255;
  if (duty > 0) duty = map(duty, 0, 255, 25, 255);           // skip the part where it only hums
  analogWrite(pin1, p > 0 ? duty : 0);
  analogWrite(pin2, p > 0 ? 0 : duty);
}

bool sense(float dt) {                                       // false: a sensor is silent
  static float was = 0;
  float now;
  if (SIMULATE) {
    simulate(dt);
    lean = simLean * 180 / PI + random(-10, 11) / 100.0; falling = simFall * 180 / PI;
    now = simPlace;
  } else {
    float gravity, turning;
    if (!readMpu(gravity, turning)) return false;
    falling = turning - gyroZero;
    lean = 0.995 * (lean + falling * dt) + 0.005 * (gravity - UPRIGHT);
    noInterrupts(); long steps = leftSteps + rightSteps; interrupts();
    now = steps / 2.0 / STEPS_PER_CM;
  }
  speed += 0.3 * ((now - was) / dt - speed);
  place = now; was = now;
  return true;
}

void drive(float p) {
  power = p;
  if (!SIMULATE) { motor(LEFT1, LEFT2, p); motor(RIGHT1, RIGHT2, p); }
}

void stop(const char *reason) { running = false; wasDown = false; why = reason; drive(0); }

void balance(float dt) {                                     // one turn of the loop
  static float upFor = 0;
  if (!sense(dt)) { stop("sensor is silent"); return; }
  if (running) {
    if (abs(lean) > 40) { stop("it fell"); return; }
    float away = constrain(place - goal, -15, 15);           // far away? Then go back gently.
    float p = K_LEAN * lean + K_FALL * falling + K_PLACE * away + K_SPEED * speed;
    drive(constrain(p, -1, 1));
  } else {
    if (abs(lean) > 40) wasDown = true;
    upFor = wasDown && abs(lean) < 4 ? upFor + dt : 0;                  // held upright for a second: go
    if (upFor > 1) { upFor = 0; goal = place; running = true; why = ""; }
  }
}

void startRobot() {
  Wire.begin(); Wire.setClock(400000);
  for (int p : {LEFT1, LEFT2, RIGHT1, RIGHT2}) { pinMode(p, OUTPUT); analogWrite(p, 0); }
  for (int p : {LEFT_A, LEFT_B, RIGHT_A, RIGHT_B}) pinMode(p, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(LEFT_A), leftTick, RISING);
  attachInterrupt(digitalPinToInterrupt(RIGHT_A), rightTick, RISING);
  if (SIMULATE) return;
  mpuWrite(0x6B, 1); mpuWrite(0x1B, 0x08); mpuWrite(0x1A, 3);   // wake up, 500 degrees/s, 44 Hz filter
  delay(200);
  Serial.println("Keep it still...");
  float sum = 0, g, t;
  for (int i = 0; i < 400; i++) { if (readMpu(g, t)) sum += t; delay(3); }
  gyroZero = sum / 400; lean = g - UPRIGHT;
}

// ---------- the page ----------
const char PAGE[] PROGMEM = R"HTML(<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Balance bot</title>
<style>body{font:18px system-ui;margin:16px;background:#14181f;color:#e8ecf2}canvas{width:100%;height:180px;background:#1d232d;border-radius:8px}
button,input{font:inherit;padding:12px 16px;border-radius:8px;border:0;margin:4px 4px 4px 0}#stop{background:#d33;color:#fff;width:100%;margin:12px 0}b{color:#6cf}</style>
<h1>Balance bot</h1><p id="state">connecting...</p><canvas id="c" width="600" height="180"></canvas><p>Blue: lean, 10 degrees to the edge.</p>
<button id="stop">STOP</button><p><input id="pin" inputmode="numeric" placeholder="PIN" size="6" aria-label="PIN">
<button data-go="-20">20 cm back</button><button data-go="20">20 cm on</button></p><p id="answer"></p>
<script>
const $ = (id) => document.getElementById(id), old = [];
const send = async (url, data) => { const r = await fetch(url, { method: "POST", body: new URLSearchParams(data) }); $("answer").textContent = await r.text(); };
$("stop").onclick = () => send("/stop", {});
document.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => send("/go", { cm: b.dataset.go, pin: $("pin").value }));
async function tick() {
  try {
    const d = await (await fetch("/data")).json();
    $("state").textContent = (d.running ? "balancing" : "off: " + d.why) + ", lean " + d.lean.toFixed(1) + " deg, place " + d.place.toFixed(0) + " cm, loop " + d.slowest + " us";
    old.push(d.lean); if (old.length > 60) old.shift();
    const g = $("c").getContext("2d"); g.clearRect(0, 0, 600, 180);
    g.strokeStyle = "#556"; g.beginPath(); g.moveTo(0, 90); g.lineTo(600, 90); g.stroke();
    g.strokeStyle = "#6cf"; g.lineWidth = 3; g.beginPath(); old.forEach((v, i) => g.lineTo(i * 10, 90 - v * 9)); g.stroke();
  } catch (e) { $("state").textContent = "no answer from the robot"; }
  setTimeout(tick, 200);
}
tick();
</script></html>)HTML";

// ---------- the locks ----------
WebServer server(80);
int pin = 0, wrong = 0;
unsigned long lockedUntil = 0;
portMUX_TYPE lock = portMUX_INITIALIZER_UNLOCKED;            // the two tasks take turns
volatile unsigned long slowest = 0;

bool allowed() {                                             // is this PIN right, and may they try?
  if (millis() < lockedUntil) { server.send(429, "text/plain", "Too many wrong PINs. Wait 30 seconds."); return false; }
  if (server.arg("pin").length() == 4 && server.arg("pin").toInt() == pin) { wrong = 0; return true; }
  if (++wrong >= 5) { wrong = 0; lockedUntil = millis() + 30000; }
  server.send(403, "text/plain", "Wrong PIN.");
  return false;
}

void sendData() {
  portENTER_CRITICAL(&lock);
  float l = lean, p = place; bool r = running; const char *w = why; unsigned long s = slowest; slowest = 0;
  portEXIT_CRITICAL(&lock);
  char text[140];
  snprintf(text, sizeof text, "{\"running\":%s,\"why\":\"%s\",\"lean\":%.2f,\"place\":%.1f,\"slowest\":%lu}", r ? "true" : "false", w, l, p, s);
  server.send(200, "application/json", text);
}

void go() {
  if (!allowed()) return;
  int cm = server.arg("cm").toInt();
  if (cm < -50 || cm > 50 || cm == 0) { server.send(400, "text/plain", "Between -50 and 50 cm, please."); return; }
  portENTER_CRITICAL(&lock); goal += cm; portEXIT_CRITICAL(&lock);
  server.send(200, "text/plain", "On my way.");
}

volatile bool stopAsked = false;                             // the balancing task does the stopping itself

void balanceTask(void *) {                                   // 200 times a second, whatever the web page does
  TickType_t wake = xTaskGetTickCount();
  while (true) {
    vTaskDelayUntil(&wake, pdMS_TO_TICKS(1000 / RATE));
    unsigned long t = micros();
    if (stopAsked) { stopAsked = false; stop("someone pressed STOP"); }
    balance(1 / RATE);
    t = micros() - t;
    if (t > slowest) slowest = t;
  }
}

void setup() {
  Serial.begin(115200);
  delay(1000);
  startRobot();
  pin = 1000 + esp_random() % 9000;                          // a new one each time
  WiFi.softAP(NETWORK, PASSWORD, 1, 0, 2);                   // two phones at most
  Serial.printf("Join the Wi-Fi \"%s\" and open http://%s   PIN: %d\n", NETWORK, WiFi.softAPIP().toString().c_str(), pin);
  server.on("/", HTTP_GET, [] { server.send_P(200, "text/html", PAGE); });
  server.on("/data", HTTP_GET, sendData);
  server.on("/stop", HTTP_POST, [] { stopAsked = true; server.send(200, "text/plain", "Stopped."); });   // anyone may stop it
  server.on("/go", HTTP_POST, go);
  server.begin();
  xTaskCreatePinnedToCore(balanceTask, "balance", 4096, nullptr, 10, nullptr, 1);
}

void loop() { server.handleClient(); delay(2); }
