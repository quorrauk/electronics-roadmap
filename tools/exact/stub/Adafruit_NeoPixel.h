#pragma once
#include "Arduino.h"
#define NEO_GRB 1
#define NEO_KHZ800 0
struct Adafruit_NeoPixel{Adafruit_NeoPixel(int,int,int){} void begin(){} void show(){} void fill(uint32_t){} void clear(){} void setPixelColor(int,uint32_t){} void setBrightness(uint8_t){} uint8_t getBrightness(){return 60;} uint32_t getPixelColor(int){return 0;} uint32_t Color(uint8_t,uint8_t,uint8_t){return 0;}};
