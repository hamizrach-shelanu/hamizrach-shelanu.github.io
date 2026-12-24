#!/bin/bash
# מעתיק את האתר הבנוי למאגר GitHub ומוסיף את קוד Travelpayouts Drive (רק לאתר ב־GitHub)
set -e
S=stage3; R=seo/ghprev
cd $S; cp -r assets img bundle.js gate.js when.js journey.js index.html main.css main.js maps.json v2.css icon-180.png icon-192.png icon-512.png $R/
python3 - "$R/index.html" <<'P'
import sys
p=sys.argv[1];s=open(p).read()
tp='''<script data-cmp-ab="2">(function(){var s=document.createElement("script");s.async=1;s.setAttribute("data-cmp-ab","2");s.src="https://tpembars.com/NjE4ODA1.js?t=618805";document.head.appendChild(s);})();</script>'''
if 'tpembars.com' not in s:
    assert s.count('</head>')==1; s=s.replace('</head>',tp+'</head>')
cnt=open('tips/gh/counter.html').read().strip()
if 'hamizrach-shelanu-gh' not in s:
    assert s.count('</head>')==1; s=s.replace('</head>',cnt+'</head>')
ga=open('tips/gh/ga.html').read().strip()
if 'G-115GC8R1ZD' not in s:
    assert s.count('</head>')==1; s=s.replace('</head>',ga+'</head>')
s=s.replace('<title>המזרח שלנו · תצוגה</title>','<title>המזרח שלנו</title>')
import re
m=re.search(r'<script src="gate\.js\?v=([\w-]+)"></script>',s)
assert m, 'gate tag'
if 'sync.js' not in s:
    s=s.replace(m.group(0), m.group(0)+'<script src="sync.js?v='+m.group(1)+'"></script>')
open(p,'w').write(s)
P
cp tips/gh/sync.js $R/sync.js
rm -f $R/m-*.html  # דף המעקב לא עולה לאתר הציבורי
SEO=seo/out; cp -r $SEO/d $SEO/og.jpg $SEO/sitemap.xml $SEO/robots.txt $SEO/deeplink.js $R/
python3 seo/inject.py $R/index.html
touch $R/.nojekyll
