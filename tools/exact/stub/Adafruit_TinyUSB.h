#pragma once
#include <cstdint>
struct Adafruit_USBD_MIDI{void setStringDescriptor(const char*){} bool begin(){return true;} int write(const uint8_t*,int n){return n;}};
