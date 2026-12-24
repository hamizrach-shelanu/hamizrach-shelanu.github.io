#!/bin/bash
# בנייה מלאה של האתר הכללי מתוך המאגר.  שימוש:  TAG=uf149 bash project/handover/scripts/build.sh
# הפלט נכתב ל־project/handover/work/tips/out (התיקייה לא נשמרת ב־git).
# הבנייה רצה על עותק זמני של work/, כי חלק מהשלבים משנים קבצי ביניים (lodge-data.js, lodge_links.json)
# ובנייה שנייה על קבצים ששונו נותנת תוצאה אחרת. כך קבצי המקור במאגר אף פעם לא משתנים, וכל בנייה זהה.
set -e; : "${TAG:?צריך להגדיר TAG, למשל TAG=uf149}"
W="$(cd "$(dirname "$0")/../work" && pwd)"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
cp -r "$W" "$TMP/work"; rm -rf "$TMP/work/tips/out"
cd "$TMP/work/tips"
mkdir out && cp -r out-seed/. out/
TAG=$TAG bash BUILD.sh
rm -rf "$W/tips/out" && cp -r "$TMP/work/tips/out" "$W/tips/out"
echo "הבנייה הסתיימה: $W/tips/out"
