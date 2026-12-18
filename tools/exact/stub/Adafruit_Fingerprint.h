#pragma once
#include <cstdint>
#define FINGERPRINT_OK 0
struct HardwareSerial;
struct Adafruit_Fingerprint{template<class T> Adafruit_Fingerprint(T*){} void begin(int){} bool verifyPassword(){return true;} int getImage(){return 1;} int image2Tz(){return 1;} int fingerFastSearch(){return 1;} int fingerID=0;};
