# Evaluate room rows from rooms.js output against Talia's criteria. usage: python3 evalrooms.py rooms_out.json cand.json caps.json
import json,re,sys
R=json.load(open(sys.argv[1])); C=json.load(open(sys.argv[2])); CAP=json.load(open(sys.argv[3])) if len(sys.argv)>3 else {}
meta={}
for k,v in C.items():
  for g in ('near','all'):
    vv=v.get(g,[]);
    if isinstance(vv,list):
      for x in vv: meta.setdefault(x['u'],x)
res={}
for u,x in R.items():
  best=None; opts=[]
  for r in x.get('rows',[]):
    if not re.search(r'\bbed', r) : continue
    m=re.match(r'(.*?)(?: We have \d+ left)? (\d[^₪]*?bed[^₪]*?)(?= \d+ feet²| Private| Ensuite| Balcony| City| Air| Garden| Mountain| Free|$)', r)
    name=r.split(' 1 ')[0][:50]
    dbl=bool(re.search(r'(double bed|king|queen)', r, re.I)) and not re.search(r'^[^₪]*\b2 single beds\b(?! or)', r)
    ac='Air conditioning' in r; pb=('Private bathroom' in r) or ('Ensuite bathroom' in r)
    f=re.search(r'(\d+) feet²', r); m2=round(int(f.group(1))*0.0929,1) if f else None
    p=re.search(r'₪ (\d+) per night', r); p=int(p.group(1)) if p else None
    ok= dbl and ac and pb and p is not None
    o=dict(name=name,dbl=dbl,ac=ac,pb=pb,m2=m2,p=p,ok=ok)
    opts.append(o)
    if ok and (m2 is None or m2>=15) and (best is None or p<best['p']): best=o
  res[u]=dict(k=x['k'],best=best,opts=opts,fac=x.get('fac',''),err=x.get('err'))
json.dump(res,open('reval.json','w'),ensure_ascii=False,indent=1)
for u,v in res.items():
  m=meta.get(u,{})
  b=v['best']
  print(v['k'],'|',m.get('n','?')[:34],'|',m.get('score'),m.get('r'),'|hub',m.get('hubkm',m.get('km')),'|', ('PASS %s ₪%s %sm²'%(b['name'],b['p'],b['m2'])) if b else ('FAIL '+('err' if v['err'] else str([ (o['name'][:20],o['dbl'],o['ac'],o['pb'],o['m2'],o['p']) for o in v['opts'][:3]]))))
