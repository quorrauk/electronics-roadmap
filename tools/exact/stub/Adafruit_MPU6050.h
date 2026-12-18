#pragma once
#include "Wire.h"
struct sensors_vec_t{float x,y,z;}; struct sensors_event_t{sensors_vec_t acceleration; sensors_vec_t gyro;};
#define MPU6050_RANGE_8_G 2
#define MPU6050_RANGE_1000_DEG 2
struct Adafruit_MPU6050{bool begin(){return true;} void setAccelerometerRange(int){} void setGyroRange(int){} void getEvent(sensors_event_t*a,sensors_event_t*,sensors_event_t*){a->acceleration={0,0,9.8f};}};
