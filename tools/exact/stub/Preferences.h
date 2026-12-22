#pragma once
#include "WString.h"
#include <cstdint>
struct Preferences{bool begin(const char*,bool=false){return true;} void end(){} int getInt(const char*,int d=0){return d;} void putInt(const char*,int){}
 uint8_t getUChar(const char*,uint8_t d=0){return d;} void putUChar(const char*,uint8_t){} String getString(const char*,String d=String()){return d;} void putString(const char*,const String&){} void clear(){}};
