#!/bin/bash
# מעתיק את האתר הבנוי לשורש המאגר ומוסיף קוד Travelpayouts, מונה Abacus, Google Analytics, קישורי שותפים (Stay22) ו־sync.js (רק באתר GitHub).
# אחרי זה: git add -A && git commit && git push.  לפני כל פרסום: git pull, והדמיה ואישור של טליה.
set -e
W="$(cd "$(dirname "$0")/../work" && pwd)"; R="$(cd "$W/../../.." && pwd)"; O="$W/tips/out"
cd "$O"; cp -r assets img bundle.js gate.js when.js journey.js index.html main.css main.js maps.json v2.css icon-180.png icon-192.png icon-512.png cal.html "$R/"
# עותק של index.html בלי התוספות, לארטיפקט התצוגה
cp "$O/index.html" "$R/project/artifact-index.html"
python3 - "$R/index.html" "$W/tips/gh" <<'P'
import sys,re
p,g=sys.argv[1],sys.argv[2];s=open(p).read()
tp='''<script data-cmp-ab="2">(function(){var s=document.createElement("script");s.async=1;s.setAttribute("data-cmp-ab","2");s.src="https://tpembars.com/NjE4ODA1.js?t=618805";document.head.appendChild(s);})();</script>'''
if 'tpembars.com' not in s:
    assert s.count('</head>')==1; s=s.replace('</head>',tp+'</head>')
cnt=open(g+'/counter.html').read().strip()
if 'hamizrach-shelanu-gh' not in s:
    s=s.replace('</head>',cnt+'</head>')
ga=open(g+'/ga.html').read().strip()
if 'G-115GC8R1ZD' not in s:
    s=s.replace('</head>',ga+'</head>')
aff=open(g+'/aff.html').read().strip()
if 'stay22-links' not in s:
    s=s.replace('</head>',aff+'</head>')
s=s.replace('<title>המזרח שלנו · תצוגה</title>','<title>המזרח שלנו</title>')
m=re.search(r'<script src="gate\.js\?v=([\w-]+)"></script>',s); assert m,'gate tag'
if 'sync.js' not in s:
    s=s.replace(m.group(0), m.group(0)+'<script src="sync.js?v='+m.group(1)+'"></script>')
open(p,'w').write(s)
P
cp "$W/tips/gh/sync.js" "$R/sync.js"
rm -f "$R"/m-*.html
# דפי היעד (d/), og.jpg, sitemap.xml, robots.txt ו־deeplink.js כבר נמצאים בשורש המאגר; inject.py מוסיף את תגי ה־SEO ל־index.html
python3 "$W/seo/inject.py" "$R/index.html"
touch "$R/.nojekyll"
echo "הועתק ל־$R. עכשיו: git add -A, commit, push"
