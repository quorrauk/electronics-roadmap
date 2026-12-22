#!/bin/sh
# Compile-checks the exact-build sketches against stand-in headers (logic and syntax only, not the real libraries).
cd "$(dirname "$0")/stub" || exit 1
check_one() {
  f="$1"
  for m in 1 0; do
    sed "s/#define ONLINE_PROTOTYPE 1/#define ONLINE_PROTOTYPE $m/" "$f" > /tmp/check.ino
    (echo '#include "Arduino.h"'; cat /tmp/check.ino; echo 'int main(){setup();loop();}') > /tmp/check.cpp
    g++ -Wall -Wno-narrowing -I. /tmp/check.cpp -o /tmp/check && { timeout 5 /tmp/check; [ $? -ne 1 ]; } && echo "OK $f ($m)" || echo "FAIL $f ($m)"
    grep -q ONLINE_PROTOTYPE "$f" || break
  done
}
for f in ../code/*.ino; do check_one "$f"; done
# Side-quest and other generated builds live in code/b. Skip a sketch whose libraries have no stub yet.
for f in ../code/b/*.ino; do
  missing=0
  for h in $(sed -n 's/.*#include[[:space:]]*[<"]\([^>"]*\)[>"].*/\1/p' "$f"); do
    [ -f "$h" ] || missing=1
  done
  if [ "$missing" = 1 ]; then echo "SKIP $f (no stub header)"; continue; fi
  check_one "$f"
done
