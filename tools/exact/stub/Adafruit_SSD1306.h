#pragma once
#include "Wire.h"
#define SSD1306_WHITE 1
#define SSD1306_BLACK 0
#define SSD1306_SWITCHCAPVCC 2
struct Adafruit_SSD1306{Adafruit_SSD1306(int,int,TW*,int){} bool begin(int,int){return true;} void ssd1306_command(int){} void clearDisplay(){} void display(){}
 void setTextSize(int){} void setTextColor(int){} void setCursor(int,int){} template<class T> void print(T){} template<class T> void print(T,int){} template<class T> void println(T){} template<class...A> void printf(const char*,A...){}
 void drawPixel(int,int,int){} void drawCircle(int,int,int,int){} void drawLine(int,int,int,int,int){} void fillCircle(int,int,int,int){} void fillRect(int,int,int,int,int){} void drawRect(int,int,int,int,int){} void drawFastHLine(int,int,int,int){} void drawFastVLine(int,int,int,int){} void fillTriangle(int,int,int,int,int,int,int){} void drawTriangle(int,int,int,int,int,int,int){} void fillRoundRect(int,int,int,int,int,int){} void drawBitmap(int,int,const uint8_t*,int,int,int){} void invertDisplay(bool){} void setTextWrap(bool){}};
