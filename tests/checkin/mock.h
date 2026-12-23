// A pretend Arduino for tests/checkin/scenarios.cpp: a clock we move by hand, pins we press, a light we can read.
#pragma once
#include <cstdint>
#include <cstdarg>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <initializer_list>
#define LOW 0
#define HIGH 1
#define INPUT_PULLUP 2
#define OUTPUT 3
enum { D0 = 0, D8 = 19, D9 = 20 };
#define NEO_GRB 0
#define NEO_KHZ800 0
inline unsigned long now_ms = 1;
inline int pins[32];
inline int lossPercent = 0;                 // chance that any one radio packet is lost
inline uint32_t seed = 1;
inline uint32_t rnd() { seed = seed * 1664525u + 1013904223u; return seed >> 8; }
inline unsigned long millis() { return now_ms; }
inline void delay(int ms) { now_ms += ms; }
inline void pinMode(int, int) {}
inline void digitalWrite(int p, int v) { pins[p] = v; }
inline int digitalRead(int p) { return p == 22 && pins[22] && (int)(rnd() % 100) < lossPercent ? LOW : pins[p]; }
inline long random(long a, long b) { return a + rnd() % (b - a); }
struct SerialMock { void begin(int) {} void println(const char *) {} void printf(const char *f, ...) { if (getenv("LOG")) { va_list a; va_start(a, f); printf("%8lu ", now_ms); vprintf(f, a); va_end(a); } } };
inline SerialMock Serial;
struct Adafruit_NeoPixel {
  uint32_t px[4] = {};
  Adafruit_NeoPixel(int, int, int) {}
  static uint32_t Color(uint8_t r, uint8_t g, uint8_t b) { return (uint32_t)r << 16 | g << 8 | b; }
  void begin() {} void setBrightness(int) {} void show() {}
  void setPixelColor(int i, uint32_t c) { px[i] = c; }
};
