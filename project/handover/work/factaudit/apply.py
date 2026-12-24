import json,sys,shutil,os
S=''
C=['tips/bundle.js','tips/data/india.json','tips/data/srilanka.json','tips/data/thailand.json','tips/data/laos.json','tips/data/laos.json.pre-laos4','tips/data/vietnam.json','tips/data/vietnam.json.pre-dalat','tips/data/cambodia.json','tips/data/philippines.json','tips/data/philippines.json.pre-siargao','india_build/india.py','japan/draft.json','india/useful.json','japan/useful.json','tips/simdata.py','tips/laos4data.py','tips/dalatdata.py','tips/siargaodata.py']
def enc(t):return json.dumps(t,ensure_ascii=False)[1:-1]
R=json.load(open(S+'factaudit/'+sys.argv[1]));ok=0;miss=[]
for r in R:
  old,new=r['old'],r['new'];hit=0
  for f in C:
    p=S+f
    if not os.path.exists(p):continue
    s=open(p).read()
    for o,n in [(old,new),(enc(old),enc(new))]:
      if o and o in s:
        if not os.path.exists(p+'.pre-audit'):shutil.copy(p,p+'.pre-audit')
        s=s.replace(o,n);hit+=1
    open(p,'w').write(s) if hit else None
    if hit: hit_f=f
  if hit: ok+=1
  else: miss.append(r)
print('הוחלו',ok,'מתוך',len(R))
for r in miss: print('לא נמצא:',r['where'],'|',r['old'][:70])
