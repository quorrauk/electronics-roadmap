#pragma once
typedef int gpio_num_t;
inline void esp_sleep_enable_ext0_wakeup(gpio_num_t, int){} inline void esp_deep_sleep_start(){}
#define GPIO_INTR_LOW_LEVEL 4
inline void esp_sleep_enable_gpio_wakeup(){} inline void esp_light_sleep_start(){}
