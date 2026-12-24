# Re-applies fixes that the build pipeline overwrites (uf103 icon, uf105 journal length). Run after BUILD.sh.
import re,sys
d=sys.argv[1] if len(sys.argv)>1 else 'out'
p=d+'/index.html';s=open(p).read()
ico='<link rel="icon" type="image/png" href="icon-192.png"><script>window.__ICONS={180:"icon-180.png",192:"icon-192.png",512:"icon-512.png"}</script>'
if '__ICONS' not in s:
    s2=re.sub(r'<link rel="icon" href="data:image/svg\+xml[^"]*">',ico,s,count=1); assert s2!=s; s=s2
open(p,'w').write(s)
p=d+'/main.js';m=open(p).read()
if 'rows: 5, maxLength: 1200' in m: m=m.replace('rows: 5, maxLength: 1200','rows: 5, maxLength: 20000',1)
assert 'maxLength: 20000' in m
open(p,'w').write(m);print('post107 ok')
# uf107c: map labels were direction="ltr" -> Hebrew rendered reversed on iPhone Safari. Use rtl and mirror the anchor.
import re
p=d+'/main.js';m=open(p).read()
a='textAnchor: left ? "end" : "start", direction: "ltr", className: "gd-map-t"'
if a in m: m=m.replace(a,'textAnchor: left ? "start" : "end", direction: "rtl", className: "gd-map-t"',1)
assert 'direction: "ltr", className: "gd-map-t"' not in m and 'direction: "rtl", className: "gd-map-t"' in m
open(p,'w').write(m)
p=d+'/bundle.js';b=open(p).read()
sw={'start':'end','end':'start','middle':'middle'}
b,n=re.subn(r'text-anchor=(\\*")(start|end|middle)(\\*") direction=(\\*")ltr(\\*")',lambda x:'text-anchor='+x.group(1)+sw[x.group(2)]+x.group(3)+' direction='+x.group(4)+'rtl'+x.group(5),b)
assert not re.search(r'direction=\\*"ltr',b), 'ltr left'
open(p,'w').write(b);print('rtl labels ok',n)
# uf111: Hampi Sanapur caution (buffer zone, unregistered guesthouses closed from time to time; research 17.12.2026)
p=d+'/bundle.js';b=open(p).read()
a='או סנאפור מעבר לנהר – כפרי, שקט וישראלי יותר. מלונות ברמה גבוהה – בהוספט'
if a in b: b=b.replace(a,a+'. בסנאפור הרבה גסטהאוסים לא רשומים, ומדי פעם הרשויות סוגרות או הורסות חלק מהם. כדאי להזמין מקום עם ביקורות טריות, ויום־יומיים לפני לוודא שהוא פועל',1)
assert 'הרשויות סוגרות או הורסות' in b
open(p,'w').write(b)
# uf111: "מתי עושים מה" per-country timing box (friend's feedback 17.12.2026)
import json,os
w=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'when.src.js')).read().replace('__WHEN__',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'when.json')).read().strip())
open(d+'/when.js','w').write(w)
p=d+'/index.html';s=open(p).read()
v=re.search(r'main\.js\?v=(uf\d+)',s).group(1)
if 'when.js' not in s:
    s=s.replace('<script src="main.js?v='+v+'"','<script src="when.js?v='+v+'" defer></script><script src="main.js?v='+v+'"',1)
assert 'when.js?v=' in s
open(p,'w').write(s);print('when ok')
# uf112: journey.js (Talia approved 17.12.2026): route map + replay in the journal, "הטיול במספרים" + day N, family link (#follow=), ready-made routes
import shutil
shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)),'journey.src.js'), d+'/journey.js')
p=d+'/index.html';s=open(p).read()
v=re.search(r'main\.js\?v=(uf\d+)',s).group(1)
if 'journey.js' not in s:
    s=s.replace('<script src="main.js?v='+v+'"','<script src="journey.js?v='+v+'" defer></script><script src="main.js?v='+v+'"',1)
assert 'journey.js?v=' in s
open(p,'w').write(s);print('journey ok')
# uf111b: Laos eVisa approval letter must be printed (laoevisa.gov.la FAQ 7.5, checked 17.12.2026). main.js keeps Hebrew as \uXXXX.
def _esc(t): return ''.join(c if ord(c)<128 else '\\u%04X'%ord(c) for c in t)
p=d+'/main.js';m=open(p).read()
a,bb=_esc('עם מכתב האישור מודפס או בנייד.'),_esc('עם מכתב האישור מודפס. חובה להדפיס אותו, בנייד לא מספיק.')
if a in m: m=m.replace(a,bb,1)
assert bb in m, 'lao letter'
open(p,'w').write(m);print('lao ok')
# uf112b: visa wording audit (17.12.2026): "בתוך X שלפני" not "עד X לפני"; India up to 120 days (indianvisaonline FAQ); "שבועיים" marked as our recommendation; Japan 6h removed; Cambodia fee approx.
import subprocess as _sp
_sp.run(['python3',os.path.dirname(os.path.abspath(__file__))+'/vfix.py',d+'/bundle.js',d+'/main.js',d+'/when.js'],check=True)
# uf113: lodging facts (Urban Kandy price, Madpackers Udaipur room) — see lodfix.py
_sp.run(['python3',os.path.dirname(os.path.abspath(__file__))+'/lodfix.py',d+'/bundle.js'],check=True)
# uf118: audit fact fixes + Shaya Resort removed (Talia 18.12.2026) — see fix118.py
_sp.run(['python3',os.path.dirname(os.path.abspath(__file__))+'/fix118.py',d],check=True)
# uf122: map area labels reversed in Safari — see fix122.py
_sp.run(['python3',os.path.dirname(os.path.abspath(__file__))+'/fix122.py',d],check=True)
# uf123: favourites buttons switch to the guide view — see fix123.py
_sp.run(['python3',os.path.dirname(os.path.abspath(__file__))+'/fix123.py',d],check=True)
# uf124: "cheapest first" sort for recommendations — see fix124.py
_sp.run(['python3',os.path.dirname(os.path.abspath(__file__))+'/fix124.py',d],check=True)
# uf125: booked destination's nights pill = nights only, one line — see fix125.py
_sp.run(['python3',os.path.dirname(os.path.abspath(__file__))+'/fix125.py',d],check=True)
# uf126: "⭐ הכי מומלץ" sort from collected Google ratings — see fix126.py
_sp.run(['python3',os.path.dirname(os.path.abspath(__file__))+'/fix126.py',d],check=True)
# uf130: Koh Tao audit fixes (Nang Yuan price, Majestic location) — see fix127.py
_sp.run(['python3',os.path.dirname(os.path.abspath(__file__))+'/fix127.py',d],check=True)
# uf133: verified price tags — see fix128.py
_sp.run(['python3',os.path.dirname(os.path.abspath(__file__))+'/fix128.py',d],check=True)
# uf135: duplicate category chips + Phu Quoc spelling — see fix129.py
_sp.run(['python3',os.path.dirname(os.path.abspath(__file__))+'/fix129.py',d],check=True)
# 20.12: 28 friend recs from other chat (commit 3670278) — see fix130.py
_sp.run(['python3',os.path.dirname(os.path.abspath(__file__))+'/fix130.py',d],check=True)
# uf138: SVG labels mirrored on iPhone (letter-spacing) — see fix131.py
_sp.run(['python3',os.path.dirname(os.path.abspath(__file__))+'/fix131.py',d],check=True)
# uf139: daily journal reminder (calendar event 21:30) — see fix132.py
_sp.run(['python3',os.path.dirname(os.path.abspath(__file__))+'/fix132.py',d],check=True)
# uf143: vintage recs (Chiang Mai + 7 destinations), Talia 23.12.2026 — see fix133.py
_sp.run(['python3',os.path.dirname(os.path.abspath(__file__))+'/fix133.py',d],check=True)

# תיקון יומן באייפון
import subprocess as _sp134;_sp134.run(["python3","fix134.py","out/bundle.js"],check=True)
