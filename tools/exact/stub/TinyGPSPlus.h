#pragma once
struct TGLoc{bool isValid(){return false;} double lat(){return 0;} double lng(){return 0;}};
struct TinyGPSPlus{TGLoc location; bool encode(int){return false;}};
