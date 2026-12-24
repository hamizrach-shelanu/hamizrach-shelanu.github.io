#!/bin/bash
# בדיקות אחרי בנייה: שרת מקומי על פורט 8810, טעינה ב־390 וב־1280 בלי שגיאות JS, ובדיקת "הטיול שלכם".
# דורש node ו־playwright עם chromium (מותקנים מראש בסביבת הענן של Claude Code).
set -e; W="$(cd "$(dirname "$0")/../work" && pwd)"; cd "$W/tips"
for f in out/bundle.js out/main.js out/gate.js; do node --check "$f"; done
(cd out && python3 -m http.server 8810 >/dev/null 2>&1) & SRV=$!; trap "kill $SRV" EXIT; sleep 2
node chk147.js      # צריך להדפיס "390 שגיאות 0" ו־"1280 שגיאות 0"
node e2e4.js        # לא מדפיס כלום כשהכול תקין
echo "הבדיקות עברו"
