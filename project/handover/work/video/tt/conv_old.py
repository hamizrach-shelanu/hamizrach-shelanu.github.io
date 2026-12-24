import json,re
CM={'לואנג פרבאנג':['ph:lpbridge','ph:xiengthong','ph:phousi','ph:monks'],'ואנג ויינג':['ph:vangvieng','ph:vangvieng2'],
'4000 האיים':['ph:mekong4000','ph:liphi'],'דון דט':['ph:mekong4000','ph:liphi'],'סיאם ריפ':['ph:angkor','ph:bayon','ph:taprohm','ph:bakheng'],
'הואה':['ph:hue','clip:hue'],'הוי אן':['ph:hoian','ph:hoian2'],'האנוי':['ph:hanoi'],'מאי צ׳או':['ph:maichau'],
'צ׳יאנג מאי':['ph:chiangmai','clip:vin_music','clip:vin_mkt'],'קו טאו':['ph:kotao','ph:own_p3','clip:own12','ph:own_p2','ph:own_p6','clip:own8'],
'קו פנגן':['ph:own_p1','clip:own9','ph:own_p4','ph:own_p7','ph:own_p8','ph:own_p11','clip:own2'],'קנדי':['ph:kandy'],'אלה':['ph:ella','ph:demodara'],
'פוג׳י':['ph:fuji','ph:fujipagoda','clip:fuji'],'קיוטו':['ph:kinkakuji','ph:kiyomizu'],'ורנאסי':['ph:varanasi'],'נונג קיאו':['ph:nongkhiaw'],
'הלונג':['ph:halong','ph:halong2'],'קוואנג סי':['ph:kuangsi','clip:kuangsi']}
def keys(city,i):
  for c,v in CM.items():
    if c in (city or ''): return [v[(i*2)%len(v)],v[(i*2+1)%len(v)]] if len(v)>1 else [v[0]]
  return None
own=lambda ks: ks and all(re.match(r'^(clip:own|ph:own_)',k) for k in ks)
V4=json.load(open('v4.json'));V5=json.load(open('v5.json'));L=json.load(open('v6l.json'))
miss={}
for k,v in V4.items():
  dest=v['dest'];area=k.startswith('a_');items=[]
  for i,r in enumerate(v['recs']):
    pk=keys(dest,i)
    if not pk: miss[dest]=miss.get(dest,0)+1
    it=dict(dn=r['dn'],line=r['line'],city=(r.get('cat') if area else dest),pk=pk)
    if area: it['h']=r.get('r','')
    else:
      if r.get('r'): it['r']=r['r']
    if own(pk): it['tag']='צילמנו בעצמנו'
    items.append(it)
  pool=keys(dest,0) or ['ph:mayabay']
  nk=('A_' if area else 'R_')+(k[2:] if area else dest)
  L[nk]=dict(h1=v['hook'],h2=v.get('pill',''),pool=pool,hook2=(keys(dest,1) or pool)[0],hpill='שמרו לטיול',hlen=66,ilen=96,cat=v.get('bgw',''),items=items,
    e1=v.get('endT') or ('עוד על '+dest),e2=v.get('endS',''),endbg=pool[-1],src=k)
for k,v in V5.items():
  items=[]
  for i,r in enumerate(v['items']):
    pk=keys(r.get('city'),i)
    if not pk: miss[r.get('city')]=miss.get(r.get('city'),0)+1
    it=dict(dn=r['dn'],line=r['line'],city=r.get('city',''),pk=pk)
    if r.get('r'): it['r']=r['r']
    if own(pk): it['tag']='צילמנו בעצמנו'
    items.append(it)
  pool=[p for p in v.get('pool',[]) if p!='clip:sapa'] or ['ph:mayabay']
  L['L_'+k]=dict(h1=v['h1'],h2=v['h2'],pool=pool,hook2=pool[min(1,len(pool)-1)],hpill='שמרו לטיול',hlen=66,ilen=78,cat=v.get('cat',''),items=items,
    e1='ועוד %s %s'%(v.get('more',''),v.get('pl','')) if v.get('more') else 'ועוד המלצות',e2='ב%s'%v.get('country',''),endbg=pool[0],src=k)
json.dump(L,open('v6l.json','w'),ensure_ascii=False,indent=1)
tot=sum(len(x['items']) for k,x in L.items() if k[:2] in('A_','R_','L_'));print('פריטים:',tot,'בלי תמונה:',sum(miss.values()))
print(sorted(miss.items(),key=lambda x:-x[1]))
