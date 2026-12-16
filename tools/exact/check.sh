#!/bin/sh
# Compile-checks the exact-build sketches against stand-in headers (logic and syntax only, not the real libraries).
cd "$(dirname "$0")/stub" || exit 1
for f in ../code/*.ino; do
  case "$f" in *scene-ble*) continue;; esac
  for m in 1 0; do
    sed "s/#define ONLINE_PROTOTYPE 1/#define ONLINE_PROTOTYPE $m/" "$f" > /tmp/check.ino
    (echo '#include "Arduino.h"'; cat /tmp/check.ino; echo 'int main(){setup();loop();}') > /tmp/check.cpp
    g++ -Wall -Wno-narrowing -I. /tmp/check.cpp -o /tmp/check && /tmp/check && echo "OK $f ($m)" || echo "FAIL $f ($m)"
    grep -q ONLINE_PROTOTYPE "$f" || break
  done
done
