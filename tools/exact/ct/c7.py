# Level C7: pro firmware, on the XIAO ESP32-S3. Interrupts, FreeRTOS tasks and queues, deep sleep,
# Bluetooth LE and over-the-air updates done safely.
# Sketches are raw strings (r'''...''') so C escapes like \n stay as written.
from ct.common import L, Boss, join, xled, xbutton, xpot, xring, xencoder, xoled

LEVEL = dict(
    id='c7', title='C7 · Pro firmware', icon='🚀', board='xiao',
    blurb='The tools that make firmware feel like a product: interrupts that never miss a click, several jobs running at once with FreeRTOS, queues to pass work between them safely, deep sleep for days of battery, Bluetooth LE to your phone, and updates over Wi-Fi that can\'t brick the prop.',
    lessons=[
L('c7-1', 'Interrupts: never miss a click',
  idea='''<p>So far the loop has <em>asked</em> each pin "have you changed?" (polling). If the loop is busy, say drawing a screen for 250 ms, a quick event in between is missed. A rotary dial gives quick pulses, so a slow loop loses clicks.</p>
<p>An <strong>interrupt</strong> turns it round: the pin tells the chip the moment it changes. The chip pauses whatever it's doing, runs a tiny function (an <em>interrupt service routine</em>, ISR), then carries on.</p>
<ul><li><code>attachInterrupt(digitalPinToInterrupt(CLK), onTurn, FALLING)</code>: run onTurn() whenever CLK goes from HIGH to LOW.</li>
<li>Mark the ISR <code>IRAM_ATTR</code> so it lives in fast memory, and keep it <strong>tiny</strong>: no Serial, no delay(), just update a variable.</li>
<li>Variables the ISR changes must be <code>volatile</code>, and the loop should copy them inside a <em>critical section</em> so it never reads one half-changed.</li></ul>
<p>The dial (a KY-040 encoder) has two outputs, CLK and DT. When CLK falls, DT tells you the direction: HIGH for clockwise, LOW for anticlockwise.</p>''',
  why='Your wrist terminal\'s dial, a heart-rate sensor\'s "data ready" pin and a tachometer all produce short pulses. Interrupts catch every one even while the screen or radio is busy.',
  predict=('''// The loop runs once every 250 ms (it's busy drawing).
// You turn the dial 5 clicks quickly, all within one 250 ms gap.
// The dial is read with an interrupt on CLK.''', 'How many clicks are counted?', ['5', '1', '0', 'It depends on the knob'], 0,
     'Each click\'s falling edge triggers the ISR right away, whatever the loop is doing, so all 5 are counted. Polling once per loop would see at most one change.'),
  sketch=r'''// Lesson C7-1: read a rotary dial with interrupts, even with a slow loop
// Board: XIAO ESP32-S3. Dial on D1 (CLK), D2 (DT), D3 (push). LED brightness follows the dial.

const int CLK = D1, DT = D2, SW = D3, LED = D0;

volatile long position = 0;
volatile bool clicked = false;
portMUX_TYPE mux = portMUX_INITIALIZER_UNLOCKED;

void IRAM_ATTR onTurn() {
  portENTER_CRITICAL_ISR(&mux);
  //@TODO DT says which way the dial turned: HIGH is clockwise (add one), LOW is anticlockwise (take one)
  if (digitalRead(DT) == HIGH) position++;
  else position--;
  //@END
  portEXIT_CRITICAL_ISR(&mux);
}

void IRAM_ATTR onClick() {
  clicked = true;
}

void setup() {
  Serial.begin(115200);
  pinMode(CLK, INPUT_PULLUP);
  pinMode(DT, INPUT_PULLUP);
  pinMode(SW, INPUT_PULLUP);
  ledcAttach(LED, 5000, 8);
  attachInterrupt(digitalPinToInterrupt(CLK), onTurn, FALLING);
  attachInterrupt(digitalPinToInterrupt(SW), onClick, FALLING);
}

long shown = 0;

void loop() {
  portENTER_CRITICAL(&mux);          // copy the shared values in one go
  long p = position;
  bool c = clicked;
  clicked = false;
  if (c) position = 0;
  portEXIT_CRITICAL(&mux);

  if (c) { p = 0; Serial.println("Click: reset to 0"); }
  if (p != shown) { shown = p; Serial.printf("Position %ld\n", p); }
  ledcWrite(LED, constrain(p * 16, 0, 255));

  delay(250);                        // a deliberately slow loop: the interrupts still catch every click
}''',
  circuit=join(xled('led', 'D0', 'yellow'), xencoder('dial', 'D1', 'D2', 'D3')),
  explain=[('void IRAM_ATTR onTurn()', 'The interrupt routine. IRAM_ATTR keeps it in fast internal memory so it can run at any moment.'),
           ('volatile long position', 'volatile tells the compiler "this can change behind your back", so it always re-reads it instead of trusting an old copy.'),
           ('attachInterrupt(digitalPinToInterrupt(CLK), onTurn, FALLING)', 'Run onTurn() every time CLK goes from HIGH to LOW: once per click of the dial.'),
           ('portENTER_CRITICAL(&mux)', 'Hold interrupts back for a moment while the loop copies the shared values, so it never sees half an update.'),
           ('delay(250)', 'Normally a bad idea. Here it proves the point: even with the loop asleep, every click is counted.')],
  done='Turning the dial clockwise counts up and anticlockwise counts down by exactly one per click, even when you spin it fast; the LED brightens with the count, and pressing the dial resets to 0.',
  challenges=[dict(t='Limit the position to 0 to {max} inside the loop (not in the ISR).', v=dict(max=[10, 20]), done='The count stops at the ends but never misses a click in between.'),
              dict(t='Count how many interrupts fired in total and print it every second, to see the dial\'s bounce.', v={}, done='You can compare raw interrupts with clicks counted.'),
              dict(t='Make a fast spin count double: if two clicks come within {ms} ms, add 2 instead of 1.', v=dict(ms=[30, 60]), done='Slow turns step by one, fast spins jump ahead.')],
  bug=(r'''const int CLK = D1, DT = D2;
volatile long position = 0;

void IRAM_ATTR onTurn() {
  if (digitalRead(DT) == HIGH) position++;
  else position--;
}

void setup() {
  Serial.begin(115200);
  pinMode(CLK, INPUT_PULLUP);
  pinMode(DT, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(CLK), onTurn, FALLING);
}

void loop() {
  static long shown = 0;
  long p = position;
  if (p != shown) { shown = p; Serial.println(p); }
}''', 'attachInterrupt(digitalPinToInterrupt(CLK), onTurn, FALLING);', 'attachInterrupt(digitalPinToInterrupt(CLK), onTurn, CHANGE);',
       'Turning the dial makes the number flicker up and back down, and it never gets anywhere.',
       'CHANGE fires on both edges of each pulse. On the rising edge DT reads the other way round, so every click adds one and then takes it away again. The direction rule only holds on the falling edge.'),
  quiz=[('Which of these belongs in an ISR?', ['Setting a flag or adding to a counter', 'Serial.println()', 'delay(10)', 'Drawing on a screen'], 0, 'An ISR pauses everything else. Do the minimum and let the loop or a task do the slow work.'),
        ('Why mark a shared variable volatile?', ['So the compiler always reads its real current value', 'So it uses less memory', 'So it survives a reboot', 'So it can be negative'], 0, 'Without volatile, the compiler may keep an old copy in a register and never see the ISR\'s change.'),
        ('What does FALLING mean in attachInterrupt?', ['Trigger when the pin goes from HIGH to LOW', 'Trigger while the pin is LOW', 'Trigger when the voltage is dropping slowly', 'Trigger on both edges'], 0, 'FALLING is the HIGH-to-LOW edge. RISING is the opposite, CHANGE is both.')],
  look='Look up the KY-040 rotary encoder\'s timing diagram (the two square waves, CLK and DT, a quarter-step apart) and see why DT gives the direction.',
  libs=[]),

L('c7-2', 'Two jobs at once: FreeRTOS tasks',
  idea='''<p>Under every ESP32 sketch runs <strong>FreeRTOS</strong>, a small operating system. Even <code>loop()</code> is really a <em>task</em> it runs for you. You can make your own:</p>
<p><code>xTaskCreatePinnedToCore(animTask, "anim", 4096, NULL, 1, NULL, 1);</code></p>
<ul><li>A task is a function with a <code>for (;;)</code> loop that <strong>never returns</strong>.</li>
<li>Inside, <code>vTaskDelay(pdMS_TO_TICKS(50))</code> means "I've nothing to do for 50 ms, let other tasks run". Unlike delay() in a single loop, it doesn't stop anything else.</li>
<li>4096 is the task's <strong>stack</strong> (its scratch memory, in bytes). Too small and it crashes; <code>uxTaskGetStackHighWaterMark()</code> tells you how much was never used.</li>
<li>The ESP32-S3 has two cores. The last number picks one: core 1 is where loop() runs; core 0 also handles Wi-Fi.</li></ul>
<p>The test: a slow job in one task (here, a pretend 2-second save) and the animation in another keeps going smoothly.</p>''',
  why='A wrist terminal draws a screen, reads sensors and talks on the radio. Giving each its own task means a slow radio never freezes the screen, without turning loop() into a giant millis() juggling act.',
  predict=('''void blinkTask(void *) {
  for (;;) { toggleLed(); vTaskDelay(pdMS_TO_TICKS(100)); }
}
// setup() starts blinkTask; then loop() does:
void loop() { delay(3000); Serial.println("done"); }''', 'What does the LED do during loop()\'s 3-second delay?', ['Keeps blinking every 100 ms', 'Freezes for 3 seconds', 'Blinks once', 'Turns off'], 0,
     'delay() only pauses the task that calls it (loop\'s). blinkTask is a separate task and carries on.'),
  sketch=r'''// Lesson C7-2: an animation task, a sensor task, and a slow loop that blocks neither
// Board: XIAO ESP32-S3. 12-LED ring on D0, speed knob on D2.

#include <Adafruit_NeoPixel.h>

Adafruit_NeoPixel ring(12, D0, NEO_GRB + NEO_KHZ800);
const int KNOB = D2;
volatile int speedMs = 80;            // written by the sensor task, read by the animation task
TaskHandle_t animHandle;

void animTask(void *param) {
  int head = 0;
  for (;;) {
    //@TODO clear the ring, light pixel head orange, show it, and move head on by one (wrapping at 12)
    ring.clear();
    ring.setPixelColor(head, ring.Color(255, 80, 0));
    ring.show();
    head = (head + 1) % 12;
    //@END
    vTaskDelay(pdMS_TO_TICKS(speedMs));
  }
}

void sensorTask(void *param) {
  for (;;) {
    speedMs = map(analogRead(KNOB), 0, 4095, 20, 300);
    vTaskDelay(pdMS_TO_TICKS(50));
  }
}

void setup() {
  Serial.begin(115200);
  ring.begin();
  ring.setBrightness(60);
  xTaskCreatePinnedToCore(animTask, "anim", 4096, NULL, 2, &animHandle, 1);
  xTaskCreatePinnedToCore(sensorTask, "sensor", 2048, NULL, 1, NULL, 1);
}

void loop() {
  Serial.println("Saving the log (pretend this is slow)...");
  delay(2000);                                   // blocks loop() only
  Serial.printf("Saved. Animation task has %u bytes of stack to spare.\n", uxTaskGetStackHighWaterMark(animHandle));
}''',
  circuit=join(xring('ring', 'D0', 12), xpot('knob', 'D2', 'Speed')),
  explain=[('void animTask(void *param)', 'A task\'s function. It gets one pointer to pass in settings (unused here) and must never return.'),
           ('for (;;) { ... }', 'A loop with no end. The task lives as long as the chip is on.'),
           ('vTaskDelay(pdMS_TO_TICKS(speedMs))', 'Sleep this task for speedMs milliseconds and let others run. pdMS_TO_TICKS converts ms into FreeRTOS ticks.'),
           ('xTaskCreatePinnedToCore(animTask, "anim", 4096, NULL, 2, &animHandle, 1)', 'Start it: function, name, stack bytes, parameter, priority (higher runs first), a handle to it, and core 1.'),
           ('uxTaskGetStackHighWaterMark(animHandle)', 'The least free stack the task has ever had. If it nears 0, give the task more stack.')],
  done='An orange dot circles the ring at a speed the knob sets, and it never stutters while the Serial Monitor shows the 2-second "saving" message over and over.',
  challenges=[dict(t='Add a third task that prints the knob value every {ms} ms.', v=dict(ms=[500, 1500]), done='Three things happen at their own pace with no millis() juggling.'),
              dict(t='Shrink the animation task\'s stack until the high-water mark is under 500 bytes, then put a safe margin back.', v={}, done='You know roughly how much stack the task really needs.'),
              dict(t='Pause the animation with vTaskSuspend(animHandle) while a button on D1 is held, and resume it on release.', v={}, done='The dot freezes while you hold the button and carries on from the same place.')],
  bug=(r'''#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel ring(12, D0, NEO_GRB + NEO_KHZ800);

void animTask(void *param) {
  int head = 0;
  for (;;) {
    ring.clear();
    ring.setPixelColor(head, ring.Color(255, 80, 0));
    ring.show();
    head = (head + 1) % 12;
    vTaskDelay(pdMS_TO_TICKS(80));
  }
}

void setup() {
  Serial.begin(115200);
  ring.begin();
  xTaskCreatePinnedToCore(animTask, "anim", 4096, NULL, 1, NULL, 1);
}

void loop() { delay(1000); }''', '  for (;;) {', '  {',
       'The ring lights one pixel, then the board reboots with an error mentioning the task "anim".',
       'Without for (;;) the task\'s code runs once and reaches the end of the function. FreeRTOS tasks must never return, so the system stops the chip. Keep the forever loop (or end the task with vTaskDelete(NULL)).'),
  quiz=[('What does vTaskDelay do that delay() in a plain sketch doesn\'t?', ['Lets every other task keep running while this one waits', 'Waits more accurately', 'Uses less code', 'Nothing different'], 0, 'On the ESP32, delay() is vTaskDelay underneath, but it only ever pauses the task that called it.'),
        ('A task crashes the board soon after starting, with a stack overflow message. What do you try first?', ['Give it a bigger stack in xTaskCreatePinnedToCore', 'Lower its priority', 'Move it to core 0', 'Add more vTaskDelay'], 0, 'Big local arrays, printf and libraries all use stack. Raise it, then check the high-water mark.'),
        ('Two tasks both write to the same variable many times a second. What\'s the risk?', ['They can interrupt each other half-way and leave it wrong', 'None: tasks take turns perfectly', 'The variable becomes read-only', 'FreeRTOS refuses to start'], 0, 'One int written by one task is usually fine, but anything bigger needs protection. That\'s the next lesson.')],
  look='Look up the FreeRTOS "Mastering the FreeRTOS Real Time Kernel" guide (free PDF) and read the chapter on task states: running, ready, blocked, suspended.',
  libs=['Adafruit NeoPixel']),

L('c7-3', 'Queues: hand work between tasks safely',
  idea='''<p>Tasks and interrupts need to pass things to each other: "button 2 was pressed", "a packet arrived". Sharing a variable works for one number, but not for a stream of events. Use a <strong>queue</strong>:</p>
<ul><li><code>xQueueCreate(10, sizeof(ButtonEvent))</code> makes a queue that holds up to 10 events, copied in and out.</li>
<li>From an <strong>interrupt</strong> use <code>xQueueSendFromISR()</code>. It never waits, so it's safe there. (The normal <code>xQueueSend()</code> may wait, which an interrupt must never do.)</li>
<li>A worker task calls <code>xQueueReceive(q, &amp;e, portMAX_DELAY)</code>: it sleeps, using no CPU, until an event arrives.</li></ul>
<p>Things only one task may use at a time, like the Serial port or a screen, get a <strong>mutex</strong> (a lock): take it, use the thing, give it back.</p>''',
  why='Your team badge\'s buttons, radio and speaker all happen at once. A queue between them means no press is lost and no task ever has to wait for another to finish.',
  predict=('''QueueHandle_t q = xQueueCreate(3, sizeof(int));
for (int i = 1; i <= 5; i++) xQueueSend(q, &i, 0);   // 0 = don't wait if full
int x;
xQueueReceive(q, &x, 0);
Serial.println(x);''', 'What prints?', ['1', '5', '3', '4'], 0,
     'The queue holds 3, so 1, 2 and 3 go in and 4 and 5 are refused (wait time 0). Queues are first in, first out, so the first one out is 1.'),
  sketch=r'''// Lesson C7-3: button interrupts send events through a queue to a worker task
// Board: XIAO ESP32-S3. Buttons D1, D2, D3; the LED on D0 flashes 1, 2 or 3 times for each press, in order.

struct ButtonEvent { uint8_t button; uint32_t at; };

const int LED = D0;
const int PINS[3] = { D1, D2, D3 };
QueueHandle_t events;
SemaphoreHandle_t serialLock;
volatile uint32_t lastPress[3];

void say(const char *text) {                    // only one task may print at a time
  xSemaphoreTake(serialLock, portMAX_DELAY);
  Serial.println(text);
  xSemaphoreGive(serialLock);
}

void IRAM_ATTR onPress(void *arg) {
  int b = (int)(intptr_t)arg;
  uint32_t now = millis();
  if (now - lastPress[b] < 150) return;        // ignore bounce
  lastPress[b] = now;
  ButtonEvent e = { (uint8_t)b, now };
  BaseType_t woken = pdFALSE;
  xQueueSendFromISR(events, &e, &woken);
  if (woken) portYIELD_FROM_ISR();
}

void workerTask(void *param) {
  ButtonEvent e;
  for (;;) {
    //@TODO wait (for ever) for the next event; then say which button it was and flash the LED that many times (button 0 = 1 flash)
    if (xQueueReceive(events, &e, portMAX_DELAY)) {
      char buf[40];
      snprintf(buf, sizeof(buf), "Button %d (pressed at %lu ms)", e.button + 1, (unsigned long)e.at);
      say(buf);
      for (int i = 0; i <= e.button; i++) {
        digitalWrite(LED, HIGH); vTaskDelay(pdMS_TO_TICKS(150));
        digitalWrite(LED, LOW);  vTaskDelay(pdMS_TO_TICKS(150));
      }
      vTaskDelay(pdMS_TO_TICKS(400));
    }
    //@END
  }
}

void heartbeatTask(void *param) {
  for (;;) {
    char buf[40];
    snprintf(buf, sizeof(buf), "(%u events waiting)", (unsigned)uxQueueMessagesWaiting(events));
    say(buf);
    vTaskDelay(pdMS_TO_TICKS(3000));
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  events = xQueueCreate(10, sizeof(ButtonEvent));
  serialLock = xSemaphoreCreateMutex();
  for (int i = 0; i < 3; i++) {
    pinMode(PINS[i], INPUT_PULLUP);
    attachInterruptArg(digitalPinToInterrupt(PINS[i]), onPress, (void *)(intptr_t)i, FALLING);
  }
  xTaskCreatePinnedToCore(workerTask, "worker", 4096, NULL, 2, NULL, 1);
  xTaskCreatePinnedToCore(heartbeatTask, "beat", 3072, NULL, 1, NULL, 1);
}

void loop() { vTaskDelay(pdMS_TO_TICKS(1000)); }''',
  circuit=join(xled('led', 'D0', 'red'), xbutton('b1', 'D1', 'green', 'ONE'), xbutton('b2', 'D2', 'yellow', 'TWO'), xbutton('b3', 'D3', 'red', 'THREE')),
  explain=[('xQueueCreate(10, sizeof(ButtonEvent))', 'Room for 10 events. Each is copied into the queue, so the sender\'s variable can change straight after.'),
           ('xQueueSendFromISR(events, &e, &woken)', 'The interrupt-safe send. woken becomes true if a waiting task should run straight away.'),
           ('portYIELD_FROM_ISR()', 'Switch to that woken task as soon as the interrupt ends, so the event is handled with no extra delay.'),
           ('xQueueReceive(events, &e, portMAX_DELAY)', 'Sleep until an event arrives, then copy it into e. While asleep the task uses no CPU at all.'),
           ('xSemaphoreTake(serialLock, portMAX_DELAY)', 'Take the lock (waiting if someone else has it), print, give it back. Lines from two tasks never mix.')],
  done='Pressing ONE, TWO, THREE quickly makes the LED flash 1, then 2, then 3 times, in the order pressed, and Serial lists each press without any lines mixed up.',
  challenges=[dict(t='Make the queue only {n} events long, press fast, and log a warning when the ISR finds it full.', v=dict(n=[2, 3]), done='You see exactly which presses were dropped.'),
              dict(t='Add a long-press event type: the ISR sends the press, and the worker decides "long" if the pin is still LOW 600 ms later.', v={}, done='Holding a button gives a different flash pattern from tapping it.'),
              dict(t='Send events from a second task too (a timer task that sends "button 0" every {s} seconds).', v=dict(s=[5, 10]), done='Timer events and real presses come out of one queue in order.')],
  bug=(r'''struct ButtonEvent { uint8_t button; uint32_t at; };
QueueHandle_t events;

void IRAM_ATTR onPress() {
  ButtonEvent e = { 0, millis() };
  BaseType_t woken = pdFALSE;
  xQueueSendFromISR(events, &e, &woken);
  if (woken) portYIELD_FROM_ISR();
}

void worker(void *) {
  ButtonEvent e;
  for (;;) if (xQueueReceive(events, &e, portMAX_DELAY)) Serial.printf("press at %lu\n", (unsigned long)e.at);
}

void setup() {
  Serial.begin(115200);
  events = xQueueCreate(10, sizeof(ButtonEvent));
  pinMode(D1, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(D1), onPress, FALLING);
  xTaskCreatePinnedToCore(worker, "worker", 4096, NULL, 1, NULL, 1);
}
void loop() { delay(1000); }''', 'xQueueSendFromISR(events, &e, &woken);', 'xQueueSend(events, &e, portMAX_DELAY);',
       'The first button press reboots the board with an "assert failed" error in the Serial Monitor.',
       'xQueueSend may wait, and portMAX_DELAY says "wait for ever if full". An interrupt must never wait, so FreeRTOS stops the chip. Inside an ISR, always use the FromISR version.'),
  quiz=[('Why use a queue instead of one shared "lastButton" variable?', ['A queue keeps every event in order; a variable only holds the latest and loses quick presses', 'Queues are faster to read', 'Variables can\'t be shared', 'Queues use less memory'], 0, 'Three quick presses into one variable leave only the last. A queue keeps all three.'),
        ('What does a task do while waiting in xQueueReceive with portMAX_DELAY?', ['Sleeps, using no CPU, until something arrives', 'Spins checking the queue', 'Blocks every other task', 'Returns at once'], 0, 'Blocked tasks cost nothing. That\'s why queue-driven designs are so power-friendly.'),
        ('What is a mutex for?', ['Letting only one task use something (like Serial or a screen) at a time', 'Sending data between tasks', 'Making a task faster', 'Handling interrupts'], 0, 'Take it before using the shared thing, give it back after. Others wait their turn.')],
  look='Look up "FreeRTOS queue vs semaphore vs mutex" and make a short note of when you\'d use each.',
  libs=[]),

L('c7-4', 'Sleep: days on a small battery',
  idea='''<p>Awake, an ESP32-S3 draws around <strong>30 to 100 mA</strong>. In <strong>deep sleep</strong> it draws about <strong>10 µA</strong>, thousands of times less. A 150 mAh battery lasts a few hours awake, but months asleep.</p>
<ul><li><code>esp_deep_sleep_start()</code> switches nearly everything off. Waking up is a <strong>fresh boot</strong>: setup() runs again from the top.</li>
<li>Choose what wakes it first: a timer (<code>esp_sleep_enable_timer_wakeup(microseconds)</code>), a button on an RTC pin (<code>esp_sleep_enable_ext0_wakeup(pin, 0)</code> for "wake when pulled LOW"), or both.</li>
<li>Normal variables are wiped. Ones marked <code>RTC_DATA_ATTR</code> live in a tiny memory that stays powered, so they survive sleep (but not a power cut: that's Preferences).</li>
<li><code>esp_sleep_get_wakeup_cause()</code> tells setup() why it woke.</li></ul>
<p>The pattern for a wearable: wake, do the job, stay up a few seconds in case of more presses, sleep again.</p>''',
  why='Notification glasses, a fitness band or a pendant spend most of their life waiting. Sleeping between jobs is the difference between charging every night and charging once a month.',
  predict=('''RTC_DATA_ATTR int a = 0;
int b = 0;
void setup() { a++; b++; Serial.printf("a=%d b=%d\\n", a, b); esp_sleep_enable_timer_wakeup(1000000); esp_deep_sleep_start(); }
// What does the third boot print (after two deep sleeps)?''', 'What prints on the third boot?', ['a=3 b=1', 'a=1 b=1', 'a=3 b=3', 'a=0 b=0'], 0,
     'RTC_DATA_ATTR memory stays powered in deep sleep, so a keeps counting. Ordinary memory is wiped, so b starts from 0 every boot.'),
  sketch=r'''// Lesson C7-4: deep sleep with a button and a timer to wake up
// Board: XIAO ESP32-S3. The LED blinks while awake; 5 s with no press and it sleeps. The button on D1 or a 20 s timer wakes it.

#include "driver/rtc_io.h"

const int LED = D0, BUTTON = D1;
const gpio_num_t WAKE_PIN = (gpio_num_t)D1;      // D1 is GPIO 2, one of the pins that can wake the chip
RTC_DATA_ATTR int bootCount = 0;                 // survives deep sleep
unsigned long awakeSince;

const char *wakeReason() {
  switch (esp_sleep_get_wakeup_cause()) {
    case ESP_SLEEP_WAKEUP_EXT0:  return "the button";
    case ESP_SLEEP_WAKEUP_TIMER: return "the timer";
    default:                     return "power on or reset";
  }
}

void goToSleep() {
  //@TODO wake on the button (pin pulled LOW, with its pull-up kept on in sleep) or after 20 seconds; say goodnight, flush Serial, then sleep
  esp_sleep_enable_ext0_wakeup(WAKE_PIN, 0);
  rtc_gpio_pullup_en(WAKE_PIN);
  rtc_gpio_pulldown_dis(WAKE_PIN);
  esp_sleep_enable_timer_wakeup(20ULL * 1000000);
  Serial.println("Going to sleep. Press the button or wait 20 s.");
  Serial.flush();
  esp_deep_sleep_start();
  //@END
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
  bootCount++;
  Serial.printf("Boot %d, woken by %s\n", bootCount, wakeReason());
  awakeSince = millis();
}

void loop() {
  digitalWrite(LED, millis() % 500 < 100);       // short blink: awake
  if (digitalRead(BUTTON) == LOW) awakeSince = millis();   // any press keeps it awake
  if (millis() - awakeSince > 5000) goToSleep();
}''',
  circuit=join(xled('led', 'D0', 'green'), xbutton('btn', 'D1', 'blue', 'WAKE')),
  explain=[('RTC_DATA_ATTR int bootCount', 'Stored in the RTC memory, which stays powered in deep sleep. Perfect for counters and "where was I" between naps.'),
           ('esp_sleep_enable_ext0_wakeup(WAKE_PIN, 0)', 'Wake when this pin reads 0 (LOW). Only RTC-capable pins can do it; on the XIAO that includes D0 to D5.'),
           ('rtc_gpio_pullup_en(WAKE_PIN)', 'The normal INPUT_PULLUP switches off in deep sleep. This keeps a pull-up on, so the pin doesn\'t float and wake the chip by accident.'),
           ('esp_sleep_enable_timer_wakeup(20ULL * 1000000)', 'Also wake after 20 seconds. The time is in microseconds; ULL makes the maths 64-bit so it doesn\'t overflow.'),
           ('Serial.flush()', 'Wait until the goodnight message has actually been sent before the power goes off.')],
  done='After 5 seconds without a press, Serial says it\'s going to sleep and the LED stops. A press, or 20 seconds, wakes it with the boot count one higher and the right wake reason.',
  challenges=[dict(t='Work out the battery life: awake {awake} s at 40 mA every minute, asleep the rest at 0.01 mA, on a 150 mAh battery.', v=dict(awake=[2, 6]), done='You have an average current and a number of days, worked from the duty cycle.'),
              dict(t='Keep the last LED colour or mode in RTC_DATA_ATTR so it comes back after each sleep.', v={}, done='The mode survives sleep but resets after unplugging, and you can explain why.'),
              dict(t='Use light sleep instead (esp_light_sleep_start) and print millis() before and after.', v={}, done='The sketch carries on from the same line after waking, instead of rebooting.')],
  bug=(r'''RTC_DATA_ATTR int bootCount = 0;

void setup() {
  Serial.begin(115200);
  bootCount++;
  Serial.printf("Boot number %d\n", bootCount);
  esp_sleep_enable_timer_wakeup(3ULL * 1000000);
  Serial.flush();
  esp_deep_sleep_start();
}

void loop() {}''', 'RTC_DATA_ATTR int bootCount = 0;', 'int bootCount = 0;',
       'The board wakes every 3 seconds as planned, but it always says "Boot number 1".',
       'Deep sleep powers down normal memory, and waking is a fresh boot, so bootCount starts at 0 every time. RTC_DATA_ATTR puts it in the small memory that stays on.'),
  quiz=[('What happens to your sketch when the ESP32 wakes from deep sleep?', ['It boots again: setup() runs from the top', 'It carries on from the line after esp_deep_sleep_start()', 'loop() continues where it was', 'Nothing until you press reset'], 0, 'Deep sleep turns off the CPU and most memory. Light sleep is the one that carries on.'),
        ('A band is awake 1% of the time at 50 mA and asleep the rest at 0.01 mA. Roughly what is the average current?', ['About 0.5 mA', 'About 50 mA', 'About 5 mA', 'About 0.01 mA'], 0, '0.01 × 50 + 0.99 × 0.01 ≈ 0.5 + 0.01 ≈ 0.51 mA. The awake time dominates, so keep it short.'),
        ('Where would you keep a setting that must survive the battery being unplugged?', ['Preferences (flash memory)', 'RTC_DATA_ATTR', 'A normal global variable', 'A volatile variable'], 0, 'RTC memory needs power. Flash keeps data with no power at all.')],
  look='Look up the XIAO ESP32-S3\'s deep sleep current, and how much the board\'s power LED and USB chip add on top. Real boards often sleep worse than the bare chip.',
  libs=[]),

L('c7-5', 'Bluetooth LE: talk to your phone',
  idea='''<p><strong>Bluetooth Low Energy</strong> (BLE) lets a phone talk to your prop with no Wi-Fi at all, using very little power. It's organised like a tiny filing cabinet:</p>
<ul><li>A <strong>service</strong> is a drawer (here, "status band"). It has a long ID called a UUID.</li>
<li>Inside are <strong>characteristics</strong>, each one value: a <em>command</em> the phone can <strong>write</strong> to ("green"), and a <em>status</em> the band can <strong>notify</strong>, pushing each change to the phone.</li>
<li>The band <strong>advertises</strong> ("I'm here, I'm called Status Band") until a phone connects. When the phone leaves, it must start advertising again.</li></ul>
<p>Wokwi doesn't simulate Bluetooth, so this sketch has a <code>SIMULATE</code> switch like lesson C5-5: in Wokwi you type the same commands into the Serial Monitor, and both paths call one <code>apply()</code> function. On your real board, set <code>SIMULATE</code> to 0 and use a free BLE app such as nRF Connect to write to the command characteristic.</p>''',
  why='Notification glasses, a fitness band and a phone remote all talk BLE. The "one apply() for every input" pattern from lesson C5-3 means you test the logic in Wokwi and only the radio is new on the real board.',
  predict=('''// The phone writes "red" to the command characteristic.
// onWrite() calls apply("red"), which lights the red LED
// and calls status->notify().''', 'Who learns about the change, and how?', ['Every phone subscribed to the status characteristic gets the new value pushed to it', 'Nobody until the phone asks again', 'Only the Serial Monitor', 'All Bluetooth devices nearby'], 0,
     'notify() pushes the value to each connected phone that has subscribed. That\'s how an app updates without polling.'),
  sketch=r'''// Lesson C7-5: a status band you control from your phone over Bluetooth LE
// Board: XIAO ESP32-S3. Green D0, yellow D1, red D2. Commands: green, yellow, red, off.
#define SIMULATE 1            // 1 in Wokwi (commands come from the Serial Monitor); 0 on your real board (Bluetooth)

#if !SIMULATE
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLE2902.h>
#define SERVICE_UUID "6e400001-b5a3-f393-e0a9-e50e24dcca9e"
#define CMD_UUID     "6e400002-b5a3-f393-e0a9-e50e24dcca9e"
#define STATUS_UUID  "6e400003-b5a3-f393-e0a9-e50e24dcca9e"
BLECharacteristic *statusChar;
bool connected = false;
#endif

const int LEDS[3] = { D0, D1, D2 };
const char *NAMES[3] = { "green", "yellow", "red" };
String status = "off";

void apply(String cmd) {
  cmd.trim();
  cmd.toLowerCase();
  //@TODO if cmd is one of NAMES, light only that LED and set status to it; "off" clears all three; anything else prints "Unknown: " and returns
  int pick = -1;
  for (int i = 0; i < 3; i++) if (cmd == NAMES[i]) pick = i;
  if (pick < 0 && cmd != "off") { Serial.println("Unknown: " + cmd); return; }
  for (int i = 0; i < 3; i++) digitalWrite(LEDS[i], i == pick);
  status = pick < 0 ? "off" : NAMES[pick];
  //@END
  Serial.println("Status: " + status);
#if !SIMULATE
  statusChar->setValue(status.c_str());
  if (connected) statusChar->notify();
#endif
}

#if !SIMULATE
class CmdCallbacks : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *c) override { apply(c->getValue()); }
};
class ServerCallbacks : public BLEServerCallbacks {
  void onConnect(BLEServer *s) override { connected = true; Serial.println("Phone connected"); }
  void onDisconnect(BLEServer *s) override { connected = false; BLEDevice::startAdvertising(); }
};
#endif

void setup() {
  Serial.begin(115200);
  for (int p : LEDS) pinMode(p, OUTPUT);
#if !SIMULATE
  BLEDevice::init("Status Band");
  BLEServer *server = BLEDevice::createServer();
  server->setCallbacks(new ServerCallbacks());
  BLEService *service = server->createService(SERVICE_UUID);
  BLECharacteristic *cmd = service->createCharacteristic(CMD_UUID, BLECharacteristic::PROPERTY_WRITE);
  cmd->setCallbacks(new CmdCallbacks());
  statusChar = service->createCharacteristic(STATUS_UUID, BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_NOTIFY);
  statusChar->addDescriptor(new BLE2902());
  service->start();
  BLEDevice::getAdvertising()->addServiceUUID(SERVICE_UUID);
  BLEDevice::startAdvertising();
  Serial.println("Advertising as Status Band");
#else
  Serial.println("Simulated: type green, yellow, red or off");
#endif
  apply("off");
}

String line;
void loop() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\n' || c == '\r') { if (line.length()) apply(line); line = ""; }
    else line += c;
  }
}''',
  circuit=join(xled('g', 'D0', 'green'), xled('y', 'D1', 'yellow'), xled('r', 'D2', 'red')),
  explain=[('#define SIMULATE 1', 'Wokwi has no Bluetooth, so with 1 the BLE code isn\'t even compiled and Serial stands in for the phone.'),
           ('createCharacteristic(CMD_UUID, BLECharacteristic::PROPERTY_WRITE)', 'A value the phone may write to. Its callbacks object hears about every write.'),
           ('PROPERTY_READ | PROPERTY_NOTIFY', 'The status can be read, and pushed to subscribed phones. | combines the two flags.'),
           ('statusChar->addDescriptor(new BLE2902())', 'The standard switch a phone flips to say "send me notifications". Without it most apps can\'t subscribe.'),
           ('BLEDevice::startAdvertising()', 'Announce the band so phones can find it. Called again after a disconnect, or it disappears for good.')],
  done='In Wokwi, typing green, yellow or red lights just that LED and off clears them, with "Unknown" for anything else. On a real board, nRF Connect finds "Status Band" and writing the same words does the same.',
  challenges=[dict(t='Add a "battery" characteristic (read and notify) that sends a pretend percent every {s} seconds.', v=dict(s=[5, 30]), done='In Serial (or nRF Connect for real) the percent updates by itself.'),
              dict(t='Accept short commands too: g, y, r and 0.', v={}, done='g and green do the same thing.'),
              dict(t='Use the "one apply()" pattern to add the same commands to the web page from lesson C5-3.', v={}, done='Phone app, web page and Serial all change the band through one function.')],
  bug=(r'''#include <BLEDevice.h>
#include <BLEServer.h>

bool connected = false;

class ServerCallbacks : public BLEServerCallbacks {
  void onConnect(BLEServer *s) override { connected = true; }
  void onDisconnect(BLEServer *s) override { connected = false; BLEDevice::startAdvertising(); }
};

void setup() {
  Serial.begin(115200);
  BLEDevice::init("Status Band");
  BLEServer *server = BLEDevice::createServer();
  server->setCallbacks(new ServerCallbacks());
  BLEService *service = server->createService("6e400001-b5a3-f393-e0a9-e50e24dcca9e");
  service->start();
  BLEDevice::startAdvertising();
}

void loop() { delay(1000); }''', 'connected = false; BLEDevice::startAdvertising(); }', 'connected = false; }',
       'The phone finds and connects to the band the first time. After it disconnects, the band never shows up in the scan again until you reset it.',
       'A BLE device stops advertising while connected. When the phone leaves, nothing turns advertising back on, so it\'s invisible. Restart advertising in onDisconnect.'),
  quiz=[('What is a BLE characteristic?', ['One value inside a service that can be read, written or notified', 'The device\'s name', 'The Bluetooth password', 'A type of antenna'], 0, 'Services group characteristics; each characteristic is one value with its own permissions.'),
        ('Why "notify" rather than letting the phone read the status every second?', ['Notify only sends when something changes, saving power and radio time', 'Reading is not allowed', 'Notify is more accurate', 'Phones can\'t read BLE values'], 0, 'Polling wastes battery on both sides. Notifications send exactly when there\'s news.'),
        ('Why does the sketch keep one apply() function for Serial and Bluetooth?', ['The logic is tested in Wokwi, and only the radio part differs on the real board', 'Bluetooth needs Serial to work', 'It\'s required by the BLE library', 'It makes the radio faster'], 0, 'Every input calls the same function, so there\'s one place to get right.')],
  look='Install nRF Connect on your phone and scan near any BLE gadget (earbuds, a fitness tracker). Look at its services and characteristics.',
  libs=[]),

L('c7-6', 'Updates over the air, safely',
  idea='''<p>Once a board is sewn into a jacket or glued inside a badge, plugging in a USB cable gets awkward. <strong>Over-the-air (OTA)</strong> updates send new firmware over Wi-Fi. The <code>ArduinoOTA</code> library does it from the Arduino IDE or PlatformIO: the board shows up as a "network port".</p>
<p>OTA is also a door into your device, so do it safely:</p>
<ul><li><strong>A password</strong> (<code>ArduinoOTA.setPassword()</code>), or anyone on the same Wi-Fi can replace your firmware.</li>
<li><strong>A version number</strong> printed at boot, so you know what is running.</li>
<li><strong>Stop the dangerous stuff</strong> in <code>onStart</code>: motors and bright LEDs off before the update begins.</li>
<li><strong>A health check, then rollback.</strong> The chip keeps the old firmware in a second slot. New firmware should prove itself (Wi-Fi up, self-test passed), then call <code>esp_ota_mark_app_valid_cancel_rollback()</code>. If it can't, it asks to go back to the old one. (Whether the chip actually rolls back depends on how its bootloader was built; marking good firmware valid is harmless either way.)</li></ul>
<p>Wokwi can't receive an upload, but it runs everything up to "Ready for updates", including the health check.</p>''',
  why='Every build you finish will want a fix later. OTA lets you update a sealed badge from your desk, and the password and rollback mean nobody else can, and a bad update can\'t leave it dead.',
  predict=('''// New firmware boots. Wi-Fi never connects (wrong password in the new code).
// After 30 s the health check gives up and calls
// esp_ota_mark_app_invalid_rollback_and_reboot().''', 'What runs after the reboot, if the bootloader supports rollback?', ['The previous firmware that worked', 'The broken new firmware again', 'Nothing: the board is bricked', 'A blank factory sketch'], 0,
     'OTA writes the new firmware into a second slot and keeps the old one. Marking the new one invalid sends the chip back to the old slot.'),
  sketch=r'''// Lesson C7-6: OTA updates with a password, a version number, and a health check before trusting new firmware
// Board: XIAO ESP32-S3. The LED blinks while the firmware is unproven and stays on once it's marked good.

#include <WiFi.h>
#include <ArduinoOTA.h>
#include <esp_ota_ops.h>

const char *VERSION = "1.0.3";
const char *WIFI_NAME = "Wokwi-GUEST", *WIFI_PASS = "";
const char *OTA_PASS = "choose-a-long-password";     // change this before using it for real
const int LED = D0;

bool otaReady = false, healthy = false, selfTestOk = false;

bool selfTest() {
  return LED == D0 && strlen(VERSION) > 0;          // stand-in for your real checks (lesson C6-6)
}

void setupOta() {
  ArduinoOTA.setHostname("tap-badge");
  ArduinoOTA.setPassword(OTA_PASS);
  ArduinoOTA.onStart([]() { digitalWrite(LED, LOW); Serial.println("Update starting: outputs off"); });
  ArduinoOTA.onProgress([](unsigned int done, unsigned int total) { Serial.printf("Update %u%%\r", done * 100 / total); });
  ArduinoOTA.onEnd([]() { Serial.println("\nUpdate done, rebooting"); });
  ArduinoOTA.onError([](ota_error_t e) { Serial.printf("Update failed, error %u\n", e); });
  ArduinoOTA.begin();
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  Serial.printf("Firmware version %s\n", VERSION);
  selfTestOk = selfTest();
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_NAME, WIFI_PASS, 6);
}

void loop() {
  bool up = WiFi.status() == WL_CONNECTED;
  if (up && !otaReady) {
    setupOta();
    otaReady = true;
    Serial.print("Ready for updates at ");
    Serial.println(WiFi.localIP());
  }
  if (otaReady) ArduinoOTA.handle();

  //@TODO once Wi-Fi is up and the self-test passed (and only once): mark this firmware as good with esp_ota_mark_app_valid_cancel_rollback() and say so
  if (!healthy && up && selfTestOk) {
    esp_ota_mark_app_valid_cancel_rollback();
    healthy = true;
    Serial.println("Health check passed: firmware marked good");
  }
  //@END

  if (!healthy && millis() > 30000) {
    Serial.println("Health check failed after 30 s: asking to roll back");
    esp_ota_mark_app_invalid_rollback_and_reboot();
    Serial.println("No older firmware to go back to; carrying on");
    healthy = true;
  }

  digitalWrite(LED, healthy ? HIGH : millis() % 400 < 200);
}''',
  circuit=join(xled('led', 'D0', 'green')),
  explain=[('ArduinoOTA.setPassword(OTA_PASS)', 'Uploads must give this password. Without it, anyone on the same network could put their own code on your badge.'),
           ('ArduinoOTA.onStart([]() { ... })', 'A small function written in place (a lambda) that runs as an update begins: the moment to switch off motors and LEDs.'),
           ('ArduinoOTA.handle()', 'Checks for an incoming update. It must run often, so it lives in loop() and nothing may block for long.'),
           ('esp_ota_mark_app_valid_cancel_rollback()', 'Tells the bootloader "this firmware works, keep it". Do it only after the checks that prove it.'),
           ('esp_ota_mark_app_invalid_rollback_and_reboot()', 'Asks to go back to the previous firmware. If there isn\'t one (first install, or in Wokwi), it returns and the code carries on.')],
  done='Serial shows the version, then "Ready for updates at" an IP address, then "Health check passed"; the LED blinks until that moment and then stays on.',
  challenges=[dict(t='Bump VERSION to 1.0.{n} and print it in onEnd too, so a log shows the change.', v=dict(n=[4, 9]), done='The log shows the old and new versions around each update.'),
              dict(t='Make the self-test fail on purpose and watch the 30 s rollback path run.', v={}, done='The failure message appears after 30 s, and you can explain what a real board would do next.'),
              dict(t='Refuse updates while the battery is below {pct}% (check it in onStart and call ESP.restart() to abort).', v=dict(pct=[20, 30]), done='A low battery blocks the update instead of risking a half-written firmware.')],
  bug=(r'''#include <WiFi.h>
#include <ArduinoOTA.h>

const char *OTA_PASS = "choose-a-long-password";

void setup() {
  Serial.begin(115200);
  WiFi.begin("Wokwi-GUEST", "", 6);
  while (WiFi.status() != WL_CONNECTED) delay(100);
  ArduinoOTA.setHostname("tap-badge");
  ArduinoOTA.setPassword(OTA_PASS);
  ArduinoOTA.begin();
  Serial.println("Ready for updates");
}

void loop() { ArduinoOTA.handle(); }''', '  ArduinoOTA.setPassword(OTA_PASS);', '  ArduinoOTA.setPort(3232);',
       'Updates work, which seems fine, until a friend on the same Wi-Fi uploads their own sketch to your badge without being asked for anything.',
       'The password line was replaced by a harmless-looking setting (3232 is already the default port). With no password, any device on the network can push firmware. A code review that only checks "does it work?" misses this.'),
  quiz=[('What stops a stranger on the same Wi-Fi updating your badge?', ['The OTA password', 'The firmware version number', 'The hostname', 'ArduinoOTA.handle()'], 0, 'The hostname just names it; only the password keeps others out.'),
        ('Why switch motors and LEDs off in onStart?', ['The update takes over the chip, so outputs could be stuck on mid-move for the whole update', 'It makes the upload faster', 'OTA needs the pins', 'To save the settings'], 0, 'A servo held mid-swing or a bright LED stuck on for a minute is a hazard. Put outputs in a safe state first.'),
        ('When should new firmware mark itself valid?', ['After it proves it works: Wi-Fi up, self-test passed', 'As the very first line of setup()', 'Never', 'Only after a power cut'], 0, 'Marking valid at once throws away the safety net. Prove it first, then commit to it.')],
  look='Look up Espressif\'s "Over The Air Updates (OTA)" page and the "app rollback" section to see how the two firmware slots and the rollback switch work.',
  libs=[]),
    ],
    boss=Boss('wrist-terminal', 'Boss build: Wrist terminal core',
  brief='''<p>Write the core firmware of your wrist terminal, using everything in this level at once.</p>
<ul><li>The <strong>dial</strong> (CLK D1, DT D2, push D3) is read with <strong>interrupts</strong> (lesson C7-1). Turns and clicks become events in a <strong>queue</strong> (lesson C7-3).</li>
<li>A <strong>UI task</strong> waits on the queue and shows one of four tabs on the OLED (D4 SDA, D5 SCL): <strong>TIME</strong> (time since boot), <strong>BATTERY</strong> (percent from the knob on D0, standing in for the battery divider), <strong>RADIO</strong> (a pretend link status) and <strong>LOG</strong> (the last few events). Turning changes tab; clicking on BATTERY toggles mV and %.</li>
<li>A separate <strong>sensor task</strong> (lesson C7-2) reads the battery every 500 ms. The OLED is shared, so protect it with a mutex.</li>
<li>Below 15% battery the BATTERY tab title flashes, whichever tab you are on.</li>
<li>After <strong>20 seconds</strong> with no dial events, the screen turns off and the chip goes into <strong>deep sleep</strong> (lesson C7-4), woken by pressing the dial. The current tab is kept in <code>RTC_DATA_ATTR</code> and comes back after waking.</li></ul>''',
  hints=['Reuse C7-1\'s ISR, but instead of a counter, push an event {LEFT, RIGHT, CLICK} with xQueueSendFromISR.', 'Have the UI task wait on the queue with a timeout of 250 ms instead of for ever, so it can redraw the clock and flash the warning even with no events.', 'Keep "last event time" in the UI task. When now minus that passes 20 s, turn the display off (SSD1306_DISPLAYOFF) and call your goToSleep().', 'D3 (the dial\'s push) is GPIO 4, which can wake the chip with ext0. Keep its pull-up on in sleep.'],
  circuit=join(xoled('oled'), xencoder('dial', 'D1', 'D2', 'D3'), xpot('batt', 'D0', 'Battery (stand-in knob)')),
  libs=['Adafruit SSD1306', 'Adafruit GFX Library'],
  starter=r'''// Boss C7: wrist terminal core. OLED on D4/D5, dial on D1 (CLK), D2 (DT), D3 (push), battery stand-in knob on D0.
// Board: XIAO ESP32-S3.
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include "driver/rtc_io.h"

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
const int CLK = D1, DT = D2, SW = D3, BATT = D0;
const char *TABS[4] = { "TIME", "BATTERY", "RADIO", "LOG" };
RTC_DATA_ATTR int tab = 0;

enum EventType : uint8_t { LEFT, RIGHT, CLICK };
struct UiEvent { EventType type; uint32_t at; };
QueueHandle_t uiEvents;
SemaphoreHandle_t screenLock;

void setup() {
  Serial.begin(115200);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  // TODO: pins, interrupts, the queue and the mutex, then start the UI and sensor tasks
}

void loop() {
  vTaskDelay(pdMS_TO_TICKS(1000));   // the tasks do the work
}''',
  solution=r'''// Boss C7 reference solution: wrist terminal core with interrupts, a queue, two tasks, a mutex and deep sleep.
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include "driver/rtc_io.h"

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
const int CLK = D1, DT = D2, SW = D3, BATT = D0;
const gpio_num_t WAKE_PIN = (gpio_num_t)D3;
const char *TABS[4] = { "TIME", "BATTERY", "RADIO", "LOG" };
RTC_DATA_ATTR int tab = 0;
RTC_DATA_ATTR int naps = 0;

enum EventType : uint8_t { LEFT, RIGHT, CLICK };
struct UiEvent { EventType type; uint32_t at; };
QueueHandle_t uiEvents;
SemaphoreHandle_t screenLock;
volatile int batteryMv = 4000;
volatile uint32_t lastClickIsr = 0;

const char *LOG_TEXT[4];
int logN = 0;
void logEvent(const char *t) { LOG_TEXT[logN % 4] = t; logN++; }

int percentFrom(int mv) {
  const int MV[] = { 3300, 3500, 3700, 3800, 3900, 4000, 4200 }, PCT[] = { 0, 5, 30, 50, 70, 85, 100 };
  if (mv <= MV[0]) return 0;
  if (mv >= MV[6]) return 100;
  int i = 1; while (MV[i] < mv) i++;
  return PCT[i - 1] + (mv - MV[i - 1]) * (PCT[i] - PCT[i - 1]) / (MV[i] - MV[i - 1]);
}

void IRAM_ATTR onTurn() {
  UiEvent e = { digitalRead(DT) == HIGH ? RIGHT : LEFT, (uint32_t)millis() };
  BaseType_t woken = pdFALSE;
  xQueueSendFromISR(uiEvents, &e, &woken);
  if (woken) portYIELD_FROM_ISR();
}

void IRAM_ATTR onClick() {
  uint32_t now = millis();
  if (now - lastClickIsr < 200) return;
  lastClickIsr = now;
  UiEvent e = { CLICK, now };
  BaseType_t woken = pdFALSE;
  xQueueSendFromISR(uiEvents, &e, &woken);
  if (woken) portYIELD_FROM_ISR();
}

void goToSleep() {
  xSemaphoreTake(screenLock, portMAX_DELAY);
  oled.ssd1306_command(SSD1306_DISPLAYOFF);
  naps++;
  Serial.println("Idle 20 s: sleeping. Press the dial to wake.");
  Serial.flush();
  esp_sleep_enable_ext0_wakeup(WAKE_PIN, 0);
  rtc_gpio_pullup_en(WAKE_PIN);
  rtc_gpio_pulldown_dis(WAKE_PIN);
  esp_deep_sleep_start();
}

void draw(bool showMv) {
  int mv = batteryMv, pct = percentFrom(mv);
  bool low = pct < 15, flash = low && millis() % 600 < 300;
  xSemaphoreTake(screenLock, portMAX_DELAY);
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setTextSize(1);
  for (int i = 0; i < 4; i++) {
    bool hide = i == 1 && flash;
    if (i == tab) { oled.fillRect(i * 32, 0, 32, 10, SSD1306_WHITE); oled.setTextColor(SSD1306_BLACK); }
    oled.setCursor(i * 32 + 2, 1);
    if (!hide) oled.print(String(TABS[i]).substring(0, 4));
    oled.setTextColor(SSD1306_WHITE);
  }
  oled.setCursor(0, 20);
  oled.setTextSize(2);
  if (tab == 0) { unsigned long s = millis() / 1000; oled.printf("%02lu:%02lu", s / 60, s % 60); }
  if (tab == 1) { if (showMv) oled.printf("%d mV", mv); else oled.printf("%d%%", pct); }
  if (tab == 2) { oled.print("LINK OK"); }
  if (tab == 3) {
    oled.setTextSize(1);
    for (int k = 0; k < 4 && k < logN; k++) { oled.setCursor(0, 16 + k * 10); oled.print(LOG_TEXT[(logN - 1 - k) % 4]); }
  }
  oled.setTextSize(1);
  oled.setCursor(0, 56);
  oled.printf("naps %d%s", naps, low ? "  LOW BATTERY" : "");
  oled.display();
  xSemaphoreGive(screenLock);
}

void uiTask(void *) {
  UiEvent e;
  bool showMv = false;
  uint32_t lastEvent = millis();
  for (;;) {
    if (xQueueReceive(uiEvents, &e, pdMS_TO_TICKS(250))) {
      lastEvent = millis();
      if (e.type == RIGHT) { tab = (tab + 1) % 4; logEvent("turn right"); }
      if (e.type == LEFT)  { tab = (tab + 3) % 4; logEvent("turn left"); }
      if (e.type == CLICK) { if (tab == 1) showMv = !showMv; logEvent("click"); }
    }
    draw(showMv);
    if (millis() - lastEvent > 20000) goToSleep();
  }
}

void sensorTask(void *) {
  for (;;) {
    batteryMv = map(analogRead(BATT), 0, 4095, 3300, 4200);
    vTaskDelay(pdMS_TO_TICKS(500));
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(CLK, INPUT_PULLUP);
  pinMode(DT, INPUT_PULLUP);
  pinMode(SW, INPUT_PULLUP);
  Wire.begin();
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  uiEvents = xQueueCreate(16, sizeof(UiEvent));
  screenLock = xSemaphoreCreateMutex();
  logEvent(esp_sleep_get_wakeup_cause() == ESP_SLEEP_WAKEUP_EXT0 ? "woke by dial" : "power on");
  attachInterrupt(digitalPinToInterrupt(CLK), onTurn, FALLING);
  attachInterrupt(digitalPinToInterrupt(SW), onClick, FALLING);
  xTaskCreatePinnedToCore(uiTask, "ui", 6144, NULL, 2, NULL, 1);
  xTaskCreatePinnedToCore(sensorTask, "sensor", 2048, NULL, 1, NULL, 1);
}

void loop() {
  vTaskDelay(pdMS_TO_TICKS(1000));
}''',
  done='Turning the dial changes tab instantly even when spun fast, clicking on BATTERY switches mV and %, a low battery flashes the BATTERY title, and 20 s of no input turns the screen off and sleeps; pressing the dial wakes it on the same tab.',
  real='On the real wrist terminal the OLED becomes the bigger TFT, the knob becomes the battery divider from lesson C5-6, and the RADIO tab shows the real ESP-NOW link from lesson C5-5.'),
)
