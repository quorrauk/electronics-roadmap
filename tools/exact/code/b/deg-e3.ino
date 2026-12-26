// Four jobs at once: read a knob, show the value, log it, and answer the keyboard. A queue and a lock keep them apart.
// Board: XIAO ESP32-S3. Potentiometer on D0. LED with 330 ohm on D2.
// Type: l = lock on or off, s = slow display on or off, m = how much memory each job has left

struct Reading { uint32_t ms; int value; };

QueueHandle_t readings;
SemaphoreHandle_t serialLock;
volatile bool useLock = true, slowDisplay = false;
volatile uint32_t lost = 0;
TaskHandle_t tasks[3];

void say(const char* who, const char* what) {      // everything goes out through here
  if (useLock) xSemaphoreTake(serialLock, portMAX_DELAY);
  Serial.print(who); vTaskDelay(1); Serial.print(": "); vTaskDelay(1); Serial.println(what);      // slow on purpose
  if (useLock) xSemaphoreGive(serialLock);
}

void sensorTask(void*) {
  TickType_t next = xTaskGetTickCount();
  for (;;) {
    Reading r = {millis(), analogRead(D0)};
    if (xQueueSend(readings, &r, 0) != pdTRUE) lost++;       // full? Never wait here: count it and go on
    vTaskDelayUntil(&next, pdMS_TO_TICKS(100));              // every 100 ms exactly, however long this took
  }
}

void displayTask(void*) {
  Reading r; char line[60]; int n = 0;
  for (;;) {
    xQueueReceive(readings, &r, portMAX_DELAY);              // sleeps until there's something to do
    analogWrite(D2, r.value >> 4);
    uint32_t late = millis() - r.ms;
    if (++n % 10 == 0) {
      snprintf(line, sizeof line, "knob %d, %lu ms old, %u waiting, %lu lost", r.value, (unsigned long)late, (unsigned)uxQueueMessagesWaiting(readings), (unsigned long)lost);
      say("display", line);
    }
    if (slowDisplay) vTaskDelay(pdMS_TO_TICKS(250));
  }
}

void logTask(void*) {
  for (;;) { say("log", "all is well"); vTaskDelay(pdMS_TO_TICKS(700)); }
}

void setup() {
  Serial.begin(115200);
  pinMode(D2, OUTPUT);
  readings = xQueueCreate(8, sizeof(Reading));
  serialLock = xSemaphoreCreateMutex();
  xTaskCreate(sensorTask, "sensor", 3072, nullptr, 3, &tasks[0]);        // name, memory, priority: 3 is the most urgent
  xTaskCreate(displayTask, "display", 3072, nullptr, 2, &tasks[1]);
  xTaskCreate(logTask, "log", 3072, nullptr, 1, &tasks[2]);
}

void loop() {                                                // this is a task too, with priority 1
  if (Serial.available()) {
    char c = Serial.read();
    if (c == 'l') { useLock = !useLock; say("you", useLock ? "lock on" : "lock off"); }
    if (c == 's') { slowDisplay = !slowDisplay; say("you", slowDisplay ? "slow display" : "fast display"); }
    if (c == 'm') for (int i = 0; i < 3; i++) {
      char line[50]; snprintf(line, sizeof line, "%u bytes never used", (unsigned)uxTaskGetStackHighWaterMark(tasks[i]));
      say(pcTaskGetName(tasks[i]), line);
    }
  }
  vTaskDelay(pdMS_TO_TICKS(20));
}
