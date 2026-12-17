#pragma once
#include "Arduino.h"
#define ILI9341_BLACK 0
#define ILI9341_WHITE 0xFFFF
struct Adafruit_ILI9341{Adafruit_ILI9341(int,int,int){} void begin(){} void fillScreen(int){} void setTextColor(int){} void setCursor(int,int){} template<class T> void print(T){} void fillRect(int,int,int,int,uint16_t){} uint16_t color565(int,int,int){return 0;}};
