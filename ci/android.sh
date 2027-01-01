#!/bin/bash
# Installs the app on the simulated phone, plays it by itself and leaves pictures and notes in out/
ID=io.github.danstheproducer.mexico; mkdir -p out; note(){ echo "$*" | tee -a out/summary.txt; }
note "Android $(adb shell getprop ro.build.version.release) · WebView $(adb shell dumpsys package com.google.android.webview | grep -m1 versionName | tr -d ' ')"
adb install -r android/app/build/outputs/apk/debug/app-debug.apk && note "installs"
adb shell settings put secure immersive_mode_confirmations confirmed; adb shell settings put global hide_error_dialogs 1
sleep 60 # let the simulated phone finish waking up
adb shell am start -W -n $ID/.MainActivity | grep -E 'Status|TotalTime' | tee -a out/summary.txt; for i in 1 2 3 4 5 6 7 8; do sleep 10; adb exec-out screencap -p > out/menu.png; done
adb logcat -d | grep -iE "chromium|capacitor|AndroidRuntime" | tail -40 > out/logcat.txt
W=$(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1); X=$((${W%x*}/2)); H=${W#*x}; node ci/ask.mjs "window.__t=[];for(const e of ['pointerdown','pointerup','pointercancel','click'])addEventListener(e,x=>__t.push(e+' '+(x.target.id||x.target.tagName)+' '+Math.round(x.clientX)+','+Math.round(x.clientY)),true);innerWidth+'x'+innerHeight+' focus '+document.hasFocus()+' go '+JSON.stringify(document.querySelector('#go').getBoundingClientRect())" | tee -a out/summary.txt
adb shell dumpsys window | grep -E 'mCurrentFocus' | tee -a out/summary.txt
adb shell input tap $X $((H*733/1000)); sleep 22; node ci/ask.mjs "'after the tap: '+G.mode+' '+__t.join(' | ')" | tee -a out/summary.txt; adb exec-out screencap -p > out/play.png
adb shell input swipe $X $((H*60/100)) $((X+200)) $((H*50/100)) 600; sleep 2; adb exec-out screencap -p > out/play2.png; sleep 45; adb exec-out screencap -p > out/play3.png
# the menu has no list of years any more, so the page itself is asked to open each one
P=$(adb shell pidof $ID); adb forward tcp:9222 localabstract:webview_devtools_remote_$P
year(){ node ci/ask.mjs "SND.quiet=true;UI.play(STAGES.findIndex(s=>s.y===$1)+${2:-0}*NST,true);G.s=150;document.querySelector('#take').style.display='none';document.querySelector('#tip').style.display='none';1" | tee -a out/summary.txt; sleep 12; adb exec-out screencap -p > out/y$1.png; node ci/ask.mjs "'$1 '+sec(G.k).st.y+' '+G.mode" | tee -a out/summary.txt; }
year 2025; year 2026 5; year 1997; year 1976; year 1990; year 2024; year 2076
adb logcat -d | grep -E "FATAL|ANR in" | head | tee -a out/summary.txt; adb shell pidof $ID >/dev/null && note "still running"; adb shell dumpsys package $ID | grep -A6 'requested permissions' | tee -a out/summary.txt; adb logcat -b events -d | grep -E "wm_relaunch|wm_on_create|am_crash|am_proc_died|am_kill|am_anr|am_low_memory" | grep -E "mexico|systemui|webview|anr|crash|low_memory" | cut -c1-200 | tail -30 > out/events.txt
adb logcat -d | grep -iE "context lost|CONTEXT_LOST|Renderer process|INFO:CONSOLE|Reload|lowmemorykiller" | cut -c1-240 | tail -40 > out/gl.txt
adb shell dumpsys meminfo $ID | grep -E "TOTAL PSS|TOTAL:|Graphics" | tee -a out/summary.txt; adb shell dumpsys meminfo | grep -E "Total RAM|Free RAM" | tee -a out/summary.txt; note done
