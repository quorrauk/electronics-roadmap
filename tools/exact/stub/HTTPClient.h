#pragma once
#include "WString.h"
struct HTTPClient{void setTimeout(int){} void begin(WiFiClientSecure&,const char*){} void addHeader(const char*,const char*){} int POST(String){return 200;} String getString(){return "";} void end(){}};
