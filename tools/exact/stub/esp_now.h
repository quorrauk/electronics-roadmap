#pragma once
#include <cstdint>

struct wifi_pkt_rx_ctrl_t{int rssi;}; struct esp_now_recv_info_t{uint8_t*src_addr; wifi_pkt_rx_ctrl_t*rx_ctrl;};
struct esp_now_peer_info_t{uint8_t peer_addr[6];uint8_t channel;bool encrypt;uint8_t lmk[16];int ifidx;};
inline int esp_now_init(){return 0;} inline int esp_now_del_peer(const uint8_t*){return 0;} inline int esp_now_set_pmk(const uint8_t*){return 0;} inline bool esp_now_is_peer_exist(const uint8_t*){return false;} inline int esp_now_add_peer(esp_now_peer_info_t*){return 0;}
inline int esp_now_send(const uint8_t*,const uint8_t*,size_t){return 0;}
inline int esp_now_register_recv_cb(void(*)(const esp_now_recv_info_t*,const uint8_t*,int)){return 0;}
typedef void* QueueHandle_t;
#define pdTRUE 1
inline QueueHandle_t xQueueCreate(int,int){return 0;} inline int xQueueSend(QueueHandle_t,const void*,int){return 0;} inline int xQueueReceive(QueueHandle_t,void*,int){return 0;} inline void xQueueReset(QueueHandle_t){} inline int uxQueueMessagesWaiting(QueueHandle_t){return 0;}
