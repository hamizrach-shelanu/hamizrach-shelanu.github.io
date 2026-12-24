# uf135 (20.12.2026): two old display bugs found while adding Da Lat.
# 1) The recs category list CATS had "שווקים", "סדנאות", "ספא", "חוף" twice (patches prepended entries), so filter chips showed twice.
#    Keep the first entry of each category.
# 2) Phu Quoc was spelled "פו קוווק" (three vav) in the map label tables; the destination key everywhere else is "פו קווק".
import sys,re,json
d=sys.argv[1]
p=d+'/bundle.js'; s=open(p,encoding='utf8').read()
i=s.index('const CATS = [["חוף", "חופים, שקיעות וטבע"]'); j=s.index(';',i)
arr=json.loads(s[i+len('const CATS = '):j]); seen=set(); out=[]
for k,l in arr:
    if k in seen: continue
    seen.add(k); out.append([k,l])
s=s[:i]+'const CATS = '+json.dumps(out,ensure_ascii=False).replace('","','", "').replace('],[','], [')+s[j:]
n=s.count('פו קוווק'); s=s.replace('פו קוווק','פו קווק')
open(p,'w',encoding='utf8').write(s)
m=d+'/main.js'; t=open(m,encoding='utf8').read(); n2=t.count('פו קוווק'); open(m,'w',encoding='utf8').write(t.replace('פו קוווק','פו קווק'))
print('fix129 cats',len(arr),'->',len(out),'pq',n,n2)
# the destination name in main.js is \u-escaped; rename it too so keys match
for f in (m,p):
    t=open(f,encoding='utf8').read()
    import re as _re
    t2,k=_re.subn(r'(?i)\\u05e4\\u05d5 \\u05e7\\u05d5\\u05d5\\u05d5\\u05e7',r'\\u05E4\\u05D5 \\u05E7\\u05D5\\u05D5\\u05E7',t)
    open(f,'w',encoding='utf8').write(t2); print('fix129 esc',f,k)
