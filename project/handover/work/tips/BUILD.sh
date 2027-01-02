#!/bin/bash
# Full build of the general site. Usage: TAG=uf61 bash BUILD.sh   (then run the test suite, then publish)
set -e; cd "$(dirname "$0")"; : "${TAG:?set TAG}"
B() { node kpg.js bundle.js bundle.js bundle.kpg.js && cp out/maps.json.prepai out/maps.json && python3 pai.py bundle.kpg.js bundle.pai.js && python3 ha.py bundle.pai.js bundle.ha.js && python3 spa.py bundle.ha.js bundle.spa.js && python3 dist.py bundle.spa.js bundle.dist.js && python3 recs2.py bundle.dist.js bundle.r2.js && python3 recs3.py bundle.r2.js bundle.r3.js && python3 ../india_build/india.py bundle bundle.r3.js bundle.in.js && python3 ../india_build/japan.py bundle bundle.in.js bundle.jp.js && python3 laos4.py bundle bundle.jp.js bundle.jp.js && python3 dalat.py bundle bundle.jp.js bundle.jp.js && python3 siargao.py bundle bundle.jp.js bundle.jp.js && python3 kr.py bundle.jp.js bundle.jp.js && TAG=$TAG node build.js bundle.jp.js out/bundle.js && node --check out/bundle.js; }
python3 ../india_build/japan.py src; python3 timesfix.py && python3 nocouple.py --main out/main.js && node --check out/main.js && node --check plan.src.js && python3 laos4.py src && python3 dalat.py src && python3 siargao.py src && python3 aifix.py && python3 aichat.py && python3 brain.py src && node --check ai.src.js && node --check aroute.src.js && node --check out/main.js && node --check plan.src.js; B; node lnk.js; python3 lodgedata.py; B
cp gate.js out/gate.js && node --check out/gate.js
# no "נבדק ב…" lines (Talia 15.12.2026); the patchers above anchor on the original text, so it goes here
sed -i "s/נבדק בדצמבר 2026\. הכללים משתנים/הכללים משתנים/" out/bundle.js && sed -i 's/<p class="my-up-s">נבדק ${esc(x.checked || "בדצמבר 2026")}\. /<p class="my-up-s">/' out/bundle.js && node --check out/bundle.js
# neutral voice for outside readers (she approved 16.12.2026): no "we" in the guide, the brand name in the footer
sed -i "s/ממה היינו מתרחקים/ממה כדאי להתרחק/g; s/<span>ההמלצות של טליה<\/span>/<span>המזרח שלנו<\/span>/" out/bundle.js && node --check out/bundle.js
# not only for couples (Talia 16.12.2026)
python3 nocouple.py out/bundle.js && python3 postfix.py out/bundle.js && node --check out/bundle.js
sed -i -E "s/v=uf[0-9]+/v=$TAG/g" out/index.html
# Performance (Talia approved 15.12.2026): coalesce page-wide observers to once per frame + rt-n collision fix
python3 ../v2src/perfpatch.py out
# V2 refinement layer (Talia approved 15.12.2026): colours, v2.css, head tags. MUST stay last.
python3 ../v2src/v2patch.py out
python3 post107.py out
# תיקוני עובדות לקו פנגן (אושרו 26.12.2026)
python3 fix162.py out/bundle.js && node --check out/bundle.js
# השלמת פרטים חסרים (27.12.2026)
python3 fix171.py out && node --check out/bundle.js
# תיקוני עובדות: כספומטים, דמי כניסה ורישיון (1.1.2027)
python3 fix203.py out/bundle.js
node --check out/bundle.js
# מקומות שאושרו ב־28.12.2026
python3 recs174.py out
node --check out/bundle.js
# נוחות בדרך: קפיצה ביעד, סרגל תחתון, כרטיסים קצרים, פתוח עכשיו (27.12.2026)
python3 way.py out/bundle.js && node --check out/bundle.js
# הנתונים שהצ׳אט עונה מהם (29.12.2026)
python3 brain.py out/bundle.js && node --check out/bundle.js
# תצוגה קצרה: כרטיסי לינה ודף הבית (28.12.2026)
python3 view.py out/bundle.js && node --check out/bundle.js
# ההמלצות שלי: דף אישי שנשלח בקישור (28.12.2026)
python3 share.py out/bundle.js && node --check out/bundle.js
# בקצרה בראש כל מדינה, הכנה לביקורת בתאילנד, מעברי גבול וסדר אחיד (29.12.2026)
python3 brief.py out/bundle.js && node --check out/bundle.js
# פיסוק אוטומטי ביומן (30.12.2026)
python3 punct.py out/bundle.js && node --check out/bundle.js
# גלילה חלקה בלי קפיצות ובלי רענון עצמי (27.12.2026). נשאר אחרון
python3 smooth.py out && node --check out/bundle.js
# מחירי תחבורה, סים וכניסות, ושערי מטבע אחידים (1.1.2027). אחרי כל מה שמוסיף מחירים
python3 fix204.py out/bundle.js
node --check out/bundle.js
# גבולות, ימים, סים, ביטוח, סידור מעברים וניידות בלינות (2.1.2027). אחרי fix204
python3 info.py out/bundle.js
node --check out/bundle.js
# ניסוחים פנימיים לא מגיעים לאתר (28.12.2026). הבנייה נכשלת אם נשאר כזה. תמיד אחרון
python3 clean.py out/bundle.js && node --check out/bundle.js
