#!/bin/bash
# Installs the self-check, waits for its answers and keeps them. usage: diag.sh <name>
ID=io.github.danstheproducer.mexico; mkdir -p out
adb shell settings put secure immersive_mode_confirmations confirmed; adb shell settings put global hide_error_dialogs 1; sleep 20
adb install -r diag.apk; adb logcat -c; adb shell am start -W -n $ID/.MainActivity | grep -E 'Status|TotalTime'
for i in $(seq 1 30); do sleep 6; adb logcat -d | grep -q "DIAG end" && break; done
adb logcat -d | grep -oE "DIAG .*" | cut -c1-260 | tee out/diag-$1.txt; adb exec-out screencap -p > out/diag-$1.png
adb shell dumpsys SurfaceFlinger | grep -m2 GLES | tee -a out/diag-$1.txt; adb shell am force-stop $ID; true
