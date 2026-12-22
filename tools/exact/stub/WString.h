#pragma once
#include <string>
struct String : std::string {
  String(){} String(const char*s):std::string(s){} String(const std::string&s):std::string(s){}
  String(float v,int){} String(int v):std::string(std::to_string(v)){}
  unsigned length() const {return size();}
  void trim(){} void toLowerCase(){} int toInt() const {return 0;} char charAt(unsigned i) const {return i<size()?(*this)[i]:0;} bool startsWith(const char*p) const {return rfind(p,0)==0;} String substring(unsigned a,unsigned b=~0u) const {return a<size()?String(std::string::substr(a,b-a)):String();}
  String operator+(const String&o) const {return String((const std::string&)*this+(const std::string&)o);}
  String operator+(const char*o) const {return String((const std::string&)*this+o);}
  String operator+(char c) const {return String((const std::string&)*this+c);}
  String& operator+=(char c){push_back(c);return *this;}
  String& operator+=(const String&o){append(o);return *this;}
  String& operator+=(const char*o){append(o);return *this;}
};
inline String operator+(const char*a,const String&b){return String(std::string(a)+(const std::string&)b);}
