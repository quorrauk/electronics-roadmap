#pragma once
#include "Arduino.h"
struct TW{void begin(){} void begin(int,int){} void setClock(int){} void beginTransmission(int){} int write(int){return 1;} int endTransmission(bool=true){return 0;} int requestFrom(int,int){return 0;} int read(){return 0;} int available(){return 0;}}; [[maybe_unused]] static TW Wire;
