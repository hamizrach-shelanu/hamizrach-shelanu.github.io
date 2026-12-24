import sys,json
d=sys.argv[1]; F=json.load(open('../fr_uf143.json',encoding='utf8'))
p=d+'/bundle.js'; s=open(p,encoding='utf8').read(); dec=json.JSONDecoder()
def blob(key):
    i=s.index(key)+len(key); o,n=dec.raw_decode(s[i:]); return i,i+n,o
i,j,R=blob('window.__RECS=')
add=0
for dest,L in F['recs'].items():
    arr=R.setdefault(dest,[]); ids={o['id'] for o in arr}
    for o in L:
        if o['id'] not in ids: arr.append(o); add+=1
upd=0
for dest,arr in R.items():
    for k,o in enumerate(arr):
        if o['id'] in F.get('upd',{}): arr[k]=F['upd'][o['id']]; upd+=1
s=s[:i]+json.dumps(R,ensure_ascii=False,separators=(',',':'))+s[j:]
i,j,V=blob('const RVD = window.__RVD = ')
V.update(F.get('rvd',{})); s=s[:i]+json.dumps(V,ensure_ascii=False,separators=(',',':'))+s[j:]
k=s.index('const XY = {')+len('const XY = '); o,n=dec.raw_decode(s[k:]); e=k+n-1
s=s[:e]+''.join(', "%s": [%s, %s]'%(a,b[0],b[1]) for a,b in F['xy'].items() if a not in o)+s[e:]
open(p,'w',encoding='utf8').write(s)
print('fix133 add',add,'upd',upd,'rvd',len(F.get('rvd',{})),'xy',len(F['xy']))
