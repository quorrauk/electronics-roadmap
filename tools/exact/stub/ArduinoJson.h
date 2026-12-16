#pragma once
#include "WString.h"
struct JsonArray; struct JsonObject;
struct JV{ JV operator[](const char*){return {};} JV operator[](int){return {};} template<class T> JV& operator=(T){return *this;}
  template<class T> T to(){return T();} template<class T> T as(){return T();} template<class T> T add(){return T();}
  bool operator==(const char*){return false;} };
struct JsonObject: JV{};
struct JsonArray: JV{ JsonObject* begin(){return 0;} JsonObject* end(){return 0;} };
struct JsonDocument: JV{};
inline int serializeJson(JsonDocument&,String&){return 0;} inline int deserializeJson(JsonDocument&,String&){return 0;}
