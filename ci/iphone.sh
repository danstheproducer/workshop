#!/bin/bash
# Builds the iPhone app, runs it on a simulated iPhone and iPad and leaves pictures and notes in out/
mkdir -p out; exec > >(tee out/log.txt) 2>&1
ID=io.github.danstheproducer.mexico; note(){ echo "$*" | tee -a out/summary.txt; }
note "$(sw_vers -productVersion) · $(xcodebuild -version | tr '\n' ' ')"
npm ci --silent && npx cap sync ios || { note "sync failed"; exit 0; }
P=ios/App/App.xcodeproj
echo "== device build"; xcodebuild -project $P -scheme App -configuration Release -sdk iphoneos -destination 'generic/platform=iOS' -derivedDataPath ddev CODE_SIGNING_ALLOWED=NO build > out/device.txt 2>&1; note "iPhone build exit $?"; tail -5 out/device.txt; grep -E "error:|warning: .*(privacy|deprecat)" out/device.txt | sort -u | head -20
A=$(find ddev/Build/Products -maxdepth 3 -name App.app | head -1); [ -n "$A" ] && note "app size $(du -sh "$A" | cut -f1) · sdk $(/usr/libexec/PlistBuddy -c 'Print DTSDKName' "$A/Info.plist") · version $(/usr/libexec/PlistBuddy -c 'Print CFBundleShortVersionString' "$A/Info.plist") · privacy manifest $(ls "$A/PrivacyInfo.xcprivacy" >/dev/null 2>&1 && echo yes || echo no) · min iOS $(/usr/libexec/PlistBuddy -c 'Print MinimumOSVersion' "$A/Info.plist")"
echo "== simulator build"; xcodebuild -project $P -scheme App -configuration Release -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' -derivedDataPath dsim CODE_SIGNING_ALLOWED=NO build > out/sim.txt 2>&1; note "simulator build exit $?"; tail -3 out/sim.txt
S=$(find dsim/Build/Products -maxdepth 3 -name App.app | head -1); [ -n "$S" ] || exit 0
xcrun simctl list devices available > out/devices.txt
pick(){ xcrun simctl list devices available -j | python3 -c "
import json,sys,re
d=json.load(sys.stdin)['devices'];best=None
for r,l in d.items():
    m=re.search(r'iOS-(\d+)-(\d+)',r)
    if not m:continue
    for x in l:
        if re.search(sys.argv[1],x['name']):
            k=(int(m[1]),int(m[2]),x['name'])
            if best is None or k>best[0]:best=(k,x['udid'])
print(best[1]+'|'+best[0][2]+' iOS %d.%d'%best[0][:2] if best else '')" "$1"; }
mem(){ ps -axo rss=,comm= | grep -E 'WebKit.(WebContent|GPU)' | sort -rn | head -2 | awk '{printf "%d MB ",$1/1024}'; }
up(){ xcrun simctl boot $U 2>/dev/null; xcrun simctl bootstatus $U -b | tail -1; xcrun simctl status_bar $U override --time 9:41 --batteryState charged --batteryLevel 100; xcrun simctl install $U "$S"; }
alive(){ xcrun simctl list devices | grep $U | grep -q Booted; }
T0=$(date +%s); late(){ [ $(( $(date +%s)-T0 )) -gt 1300 ]; }
for W in 'iPhone 17 Pro Max|2025 2026 1997 1976 2024 2076' 'iPad mini|2025'; do
  late && { note 'no time left'; break; }
  D=$(pick "${W%%|*}"); [ -n "$D" ] || { note "no simulator for $W"; continue; }; U=${D%%|*}; N=${D#*|}; T=$(echo "$W" | cut -c1-4)
  note "== $N"; up; xcrun simctl launch $U $ID && note "opens"; sleep 30; xcrun simctl io $U screenshot out/$T-menu.png
  for Y in ${W##*|}; do
    late && { note 'no time left'; break; }
    alive || { note "the simulator went down before $Y, started again"; up; }
    C=$(xcrun simctl get_app_container $U $ID app); H="$C/public/index.html"; [ -f /tmp/i.html ] || cp "$H" /tmp/i.html
    xcrun simctl terminate $U $ID; python3 - "$H" $Y <<'PY'
import sys
s=open('/tmp/i.html').read();i=s.index('<script>');open(sys.argv[1],'w').write(s[:i]+"<script>history.replaceState(null,'','?auto&y=%s&s=150')</script>\n<style>#take,#tip{display:none!important}</style>\n"%sys.argv[2]+s[i:])
PY
    xcrun simctl launch $U $ID; sleep 14; date +%T; xcrun simctl io $U screenshot out/$T-$Y.png; date +%T; note "$Y $(mem)"
  done
  alive && note "still up at the end"; xcrun simctl shutdown $U
done
ls ~/Library/Logs/DiagnosticReports 2>/dev/null | grep -i '^App' | head -3 | sed 's/^/crash: /' | tee -a out/summary.txt
for f in out/*.png; do sips -g pixelWidth -g pixelHeight "$f" | tr '\n' ' '; echo; done
note done
