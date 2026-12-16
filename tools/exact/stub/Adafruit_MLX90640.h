#pragma once
#define MLX90640_I2CADDR_DEFAULT 0x33
enum{MLX90640_CHESS,MLX90640_ADC_18BIT,MLX90640_4_HZ};
struct Adafruit_MLX90640{bool begin(int,TW*){return true;} void setMode(int){} void setResolution(int){} void setRefreshRate(int){} int getFrame(float*){return 0;}};
