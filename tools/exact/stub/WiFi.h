#pragma once
#include "Arduino.h"
#define WIFI_STA 1
struct W{void mode(int){} void disconnect(){} void macAddress(uint8_t*){} int status(){return 3;} void begin(const char*,const char*){}}; static W WiFi;
#define WL_CONNECTED 3
struct W2{}; 
