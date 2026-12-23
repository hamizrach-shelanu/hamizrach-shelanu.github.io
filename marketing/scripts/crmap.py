import json,glob,re,hashlib
S='/tmp/claude-0/s/132821562322/scratchpad'
PHI={}
for f in glob.glob(S+'/vid/*.json')+glob.glob(S+'/recv/*.json'):
    try:d=json.load(open(f))
    except:continue
    if isinstance(d,list):
        for e in d:
            if isinstance(e,dict) and 'k' in e and 'artist' in e:PHI.setdefault(e['k'],(re.sub(r'\s*\(more photos\)','',re.sub('<[^>]+>','',e['artist'])).strip(),e['lic']))
M=json.load(open(S+'/tt/clips/meta.json'))
def who(key):
    t,k=key.split(':',1)
    if t=='clip':
        m=M[k];return None if m.get('lic')=='own' else (m['author'],m['lic'])
    return PHI.get(k,'MISSING:'+k)
def credit(keys):
    out=[]
    for k in keys:
        w=who(k)
        if w and w not in out:out.append(w)
    miss=[w for w in out if isinstance(w,str)]
    if miss:raise SystemExit(miss)
    return 'קרדיט צילום (Wikimedia Commons): '+', '.join(f'{a} ({l})' for a,l in out) if out else ''
V4=json.load(open(S+'/tt/v4.json'));V5=json.load(open(S+'/tt/v5.json'));V3=json.load(open(S+'/tt/v3.json'))
CR={}
for k,v in V4.items():CR['r_'+hashlib.md5(k.encode()).hexdigest()[:6]]=credit([v['bg'][0]]+[r['pk'] for r in v['recs'] if r['pk']])
for k,v in V5.items():CR['l_'+hashlib.md5(k.encode()).hexdigest()[:6]]=credit([v['pool'][0],v['pool'][1%len(v['pool'])]]+[i['pk'] for i in v['items'] if i['pk']])
c=V3['choose1'];CR['choose1']=credit(['clip:'+c['hookClip']]+[('clip:'+i['clip']) if i.get('clip') else 'ph:'+i['ph'] for i in c['items']])
json.dump(CR,open(S+'/credits_new.json','w'),ensure_ascii=False,indent=0)
for k in list(CR)[:3]+['choose1']:print(k,CR[k])
