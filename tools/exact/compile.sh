#!/bin/sh
# Real compile of the exact-build sketches with the ESP32 / Arduino toolchain (arduino-cli).
# Each sketch is compiled as plain C++ (so functions must be defined before they're used, which the sketches do),
# both ways round when it has an ONLINE_PROTOTYPE switch.
# Setup (once): arduino-cli, the esp32 core 3.x and ArduinoCore-avr in ~/Arduino/hardware, avr-gcc, universal-ctags,
# and the libraries named in each sketch in ~/Arduino/libraries.
# Usage: tools/exact/compile.sh [name ...]   (names from tools/exact/code/b, without .ino)
# Board per sketch: a "// Board:" comment containing Uno, Pico, C6 or (default) the XIAO ESP32-S3.
cd "$(dirname "$0")/code/b" || exit 1
names="$*"; [ -z "$names" ] && names=$(ls *.ino | sed 's/\.ino$//')
fail=0
for n in $names; do
  [ -f "$n.ino" ] || continue
  f="$n.ino"
  board=espressif:esp32:XIAO_ESP32S3
  head -5 "$f" | grep -q "Board: Arduino Uno" && board=arduino:avr:uno
  head -5 "$f" | grep -q "Board: ESP32-C6" && board=espressif:esp32:esp32c6
  head -5 "$f" | grep -q "Board: XIAO_ESP32C6" && board=espressif:esp32:XIAO_ESP32C6
  head -5 "$f" | grep -q "USB: OTG" && board="$board:USBMode=default"   # USB game controllers need TinyUSB
  for m in 1 0; do
    d=/tmp/cc/$n-$m; rm -rf "$d"; mkdir -p "$d"
    : > "$d/$n-$m.ino"
    (echo '#include <Arduino.h>'; sed "s/#define ONLINE_PROTOTYPE 1/#define ONLINE_PROTOTYPE $m/" "$f") > "$d/main.cpp"
    extra=""; [ "$board" = arduino:avr:uno ] && extra="--build-property compiler.path=/usr/bin/"
    if arduino-cli compile -b "$board" --build-property runtime.tools.ctags.path=/usr/bin $extra "$d" > "$d.log" 2>&1; then
      echo "OK   $n ($m)"
    else
      echo "FAIL $n ($m)"; grep -E "error|Error during" "$d.log" | grep -v "initializing\|Downloading" | head -8; fail=1
    fi
    grep -q ONLINE_PROTOTYPE "$f" || break
  done
done
for p in *.py; do
  [ -z "$*" ] || echo " $* " | grep -q " ${p%.py} " || continue
  python3 -c "import ast,sys; ast.parse(open(sys.argv[1]).read())" "$p" && echo "OK   $p (syntax)" || { echo "FAIL $p"; fail=1; }
done
for y in *.yaml; do
  [ -f "$y" ] || continue
  [ -z "$*" ] || echo " $* " | grep -q " ${y%.yaml} " || continue
  python3 -c "
import sys, yaml
class L(yaml.SafeLoader): pass
L.add_multi_constructor('!', lambda l, s, n: None)   # ESPHome tags like !secret
yaml.load(open(sys.argv[1]), Loader=L)" "$y" && echo "OK   $y (YAML)" || { echo "FAIL $y"; fail=1; }
done
for j in *.js; do
  [ -f "$j" ] || continue
  [ -z "$*" ] || echo " $* " | grep -q " ${j%.js} " || continue
  node --check "$j" && echo "OK   $j (syntax)" || { echo "FAIL $j"; fail=1; }
done
exit $fail
