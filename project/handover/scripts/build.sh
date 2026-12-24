#!/bin/bash
# בנייה מלאה של האתר הכללי מתוך המאגר.  שימוש:  TAG=uf149 bash project/handover/scripts/build.sh
# הפלט נכתב ל־project/handover/work/tips/out (התיקייה לא נשמרת ב־git).
set -e; : "${TAG:?צריך להגדיר TAG, למשל TAG=uf149}"
W="$(cd "$(dirname "$0")/../work" && pwd)"
cd "$W/tips"
# out נוצר מחדש מהזרע בכל בנייה, כדי שהבנייה לא תלויה בשאריות מבנייה קודמת
rm -rf out && mkdir out && cp -r out-seed/. out/
TAG=$TAG bash BUILD.sh
echo "הבנייה הסתיימה: $W/tips/out"
