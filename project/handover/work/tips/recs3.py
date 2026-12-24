# Adds TikTok/Instagram traveler recommendations (research of 15.12.2026) from ../recs_out/*.json into window.__RECS.
import json,sys,glob,re,urllib.parse
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
i=s.index('window.__RECS=');j=s.index('\n',i);raw=s[i+len('window.__RECS='):j];semi=raw.endswith(';')
R=json.loads(raw.rstrip(';'))
G='https://www.google.com/maps/search/?api=1&query='
CATS={"מסעדה","בית קפה","אטרקציה","חוף","שוק","ספא","כושר","סדנה","קניות","מקום ליד"}
add=0
for f in sorted(x for x in glob.glob('../recs_out/*.json') if not x.endswith('_rv.json')):
  D=json.load(open(f,encoding='utf-8'))
  for dest,L in D.items():
    cur=R.setdefault(dest,[]); have={x['n'].lower() for x in cur}
    for k,x in enumerate(L):
      n=(x.get('n') or '').strip()
      if not n or n.lower() in have or x.get('cat') not in CATS: continue
      sr=(x.get('src') or '').strip()
      ig=sr if re.match(r'https?://(www\.)?instagram\.com/',sr) else ''
      tt=sr if re.match(r'https?://(www\.|vm\.|m\.)?tiktok\.com/',sr) else ''
      slug=re.sub(r'[^a-z0-9]+','-',n.lower()).strip('-')[:30] or str(k)
      cur.append({"id":"r3-"+slug,"n":n,"cat":x['cat'],"d":x.get('d',''),"c":x.get('c',''),"p":x.get('p',''),"m":x.get('m',''),
        "u":G+urllib.parse.quote_plus(x.get('q') or n),"w":"","ig":ig,"tt":tt,"ph":"","dist":x.get('dist',''),"far":bool(x.get('far')),
        "cp":(x.get("cp") or ("מומלץ על ידי מטיילים ברשתות." if (ig or tt) else "מומלץ במדריכים ובביקורות של מטיילים.")),"src":"social"})
      have.add(n.lower()); add+=1
out=s[:i]+'window.__RECS='+json.dumps(R,ensure_ascii=False,separators=(',',':'))+(';' if semi else '')+s[j:]
open(dst,'w',encoding='utf-8').write(out)
print('recs3 added',add,'dests',len(R))
