#!/bin/sh
# Compile every "Code the chips" sketch (C0-C4 for the Arduino Uno, C5 on for the XIAO ESP32-S3): the full lesson sketches, the starters with TODOs,
# the fixed bug-hunt code and the boss starters and (unpublished) reference solutions.
# Setup as in compile.sh (arduino-cli, ArduinoCore-avr and the esp32 core 3.1.1 in ~/Arduino/hardware, apt gcc-avr).
# Usage: tools/exact/ct-compile.sh [prefix]   (e.g. c3 for one level)
cd "$(dirname "$0")" || exit 1
out=/tmp/ct-sketches; rm -rf "$out"
python3 codetrack.py --sketches "$out" || exit 1
fail=0
for f in "$out"/*.ino; do
  n=$(basename "$f" .ino)
  [ -z "$1" ] || case "$n" in $1*) ;; *) continue ;; esac
  d=/tmp/ct-build/$n; rm -rf "$d"; mkdir -p "$d"
  : > "$d/$n.ino"
  (echo '#include <Arduino.h>'; cat "$f") > "$d/main.cpp"
  case "$n" in c[0-4]-*) board="-b arduino:avr:uno --build-property compiler.path=/usr/bin/" ;; *) board="-b espressif:esp32:XIAO_ESP32S3" ;; esac
  # shellcheck disable=SC2086
  if arduino-cli compile $board --build-property runtime.tools.ctags.path=/usr/bin "$d" > "$d.log" 2>&1; then
    echo "OK   $n"
  else
    echo "FAIL $n"; grep -E "error" "$d.log" | grep -v "initializing\|Downloading\|index" | head -6; fail=1
  fi
done
exit $fail
