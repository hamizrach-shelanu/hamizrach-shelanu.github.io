#!/bin/bash
# בונה את הדפים לכל יעד, תמונת השיתוף ומפת האתר (רק לאתר ב־GitHub)
set -e; cd .
node seo/extract.js >/dev/null; python3 seo/gen.py
python3 -c "
import json;s=json.load(open('seo/stats.json'));t=open('seo/ogA.tpl.html').read().replace('STATS',f\"{s['n']} יעדים · {s['nl']} לינות · {s['nr']} המלצות\");open('seo/og.html','w').write(t)"
node seo/og.js; python3 -c "
from PIL import Image;Image.open('seo/out/og.png').convert('RGB').save('seo/out/og.jpg',quality=88)"; rm seo/out/og.png
cp seo/deeplink.js seo/out/deeplink.js; echo "seo ok $(ls seo/out/d | wc -l)"
