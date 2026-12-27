# השלמת ציונים, שעות, קישורים מדויקים וסימונים במפה (טליה ביקשה 27.12.2026). שימוש: python3 fix171.py out
import json,sys
o=sys.argv[1];J=json.load(open('fix171.json',encoding='utf8'));U=J['u']
p=o+'/bundle.js';s=open(p,encoding='utf8').read();w='window.__RECS=';i=s.index(w)+len(w);R,n=json.JSONDecoder().raw_decode(s[i:]);done=set()
for l in R.values():
    for x in l:
        if x['id'] in U:x.update(U[x['id']]);done.add(x['id'])
assert done==set(U),set(U)-done
s=s[:i]+json.dumps(R,ensure_ascii=False,separators=(',',':'))+s[i+n:]
a='את המיקום שלהם לא הצלחנו לאמת, אז לא סימנו אותם.';assert s.count(a)==1
s=s.replace(a,'הם מחוץ לשטח המפה, או שאת המיקום שלהם לא הצלחנו לאמת.')
open(p,'w',encoding='utf8').write(s)
M=json.load(open(o+'/maps.json',encoding='utf8'))
for k,v in J['pins'].items():M[k]['pins'].update(v)
for k,v in J['unpin'].items():
    for z in v:M[k]['pins'].pop(z,None)
json.dump(M,open(o+'/maps.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print('fix171',len(done))
