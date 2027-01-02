# מסנכרן לדפי היעד (data.json) את טקסטי ההמלצות מהאתר הבנוי, לפי מזהה. הרצה: python3 seo/sync_recs.py tips/out/bundle.js (מתוך work), ואז gen.py
import json,sys,re
b=open(sys.argv[1],encoding='utf8').read();i=b.index('window.__RECS={')+14
R=json.JSONDecoder().raw_decode(b[i:])[0]
D=json.load(open('seo/data.json',encoding='utf8'));I={x['id']:x for v in R.values() for x in v}
ch=0;gone=[];have=set()
norm=lambda s:re.sub(r'\s+',' ',s or '').strip()
for d in D:
    keep=[]
    for r in d['recs']:
        x=I.get(r['id'])
        if not x: gone.append((d['name'],r['n']));continue
        have.add(r['id']);keep.append(r)
        for k in ('p','c','d'):
            if k in x and norm(x[k])!=norm(r.get(k)): r[k]=norm(x[k]);ch+=1;print(d['name'],r['n'],k,'|',r[k][:90]) if '-v' in sys.argv else None
    d['recs']=keep
    for l in d['lod']: l['n']=re.sub(r'(מחיר מצוין|שווה במיוחד|הכי שווה כאן)+$','',l['n']).strip()
json.dump(D,open('seo/data.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
print('synced',ch,'gone',gone,'missing',len(set(I)-have))
