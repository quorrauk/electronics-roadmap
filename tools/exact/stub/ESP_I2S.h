#pragma once
#include <cstddef>
enum{I2S_MODE_PDM_RX,I2S_MODE_STD,I2S_DATA_BIT_WIDTH_16BIT,I2S_SLOT_MODE_MONO};
struct I2SClass{void setPinsPdmRx(int,int){} void setPins(int,int,int){} bool begin(int,int,int,int){return true;} size_t readBytes(char*,size_t n){return n;} size_t write(const uint8_t*,size_t n){return n;}};
