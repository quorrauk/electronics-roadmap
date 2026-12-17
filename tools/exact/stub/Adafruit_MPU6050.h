#pragma once
#include "Wire.h"
struct sensors_vec_t{float x,y,z;}; struct sensors_event_t{sensors_vec_t acceleration;};
struct Adafruit_MPU6050{bool begin(){return true;} void getEvent(sensors_event_t*a,sensors_event_t*,sensors_event_t*){a->acceleration={0,0,9.8f};}};
