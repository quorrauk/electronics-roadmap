#pragma once
#define ESP_OK 0
#include <cstdint>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <algorithm>
#include <ctime>
inline bool getLocalTime(struct tm*,int=5000){return false;} inline void configTzTime(const char*,const char*){} inline void configTime(long,int,const char*){}
#include "WString.h"
using std::max;
using std::min;
#define SERIAL_8N1 0
using std::min;
#define PI 3.14159265
#define LOW 0
#define HIGH 1
#define INPUT_PULLUP 2
#define OUTPUT 3
#define INPUT 4
enum {D0,D1,D2,D3,D4,D5,D6,D7,D8,D9,D10};
inline unsigned long millis(){return 0;} inline int digitalRead(int){return 1;} inline void pinMode(int,int){} inline void delay(int){} inline void digitalWrite(int,int){}
inline int analogReadMilliVolts(int){return 2000;} inline int analogRead(int){return 2048;} inline uint32_t esp_random(){return 4;} inline void randomSeed(unsigned long){} inline void analogWrite(int,int){} inline void ledcAttach(int,int,int){} inline void ledcWrite(int,int){} inline void analogReadResolution(int){} inline void tone(int,float,int=0){} inline void noTone(int){} inline long random(long a,long b){return a;} inline unsigned long micros(){return 0;} inline int digitalPinToInterrupt(int p){return p;} inline void attachInterrupt(int,void(*)(),int){}
#define FALLING 2
#define IRAM_ATTR
template<class T,class A,class B> T constrain(T x,A a,B b){return x<a?a:x>b?b:x;}
struct S{void begin(int,int=0,int=0,int=0){} template<class...A> void printf(const char*,A...){} template<class T> void println(T){} void println(){} template<class T> void print(T){} int available(){return 0;} int read(){return 0;} int peek(){return -1;} void flush(){} String readStringUntil(char){return String();} void setTimeout(long){}}; static S Serial; [[maybe_unused]] static S Serial1; [[maybe_unused]] static S Serial2;
struct EspClass{void restart(){}}; [[maybe_unused]] static EspClass ESP;
