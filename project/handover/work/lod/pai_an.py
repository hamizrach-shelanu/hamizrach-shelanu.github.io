import json,re,sys
c=json.load(open('c6.json'))
seen=set()
for k,v in c.items():
  for x in v.get('near',[]):
    if x['n'] in seen: continue
    seen.add(x['n'])
    p=int(re.sub(r'\D','',x['pr']) or 0)
    rows=[]
    for r in x.get('rooms',[]):
      m=re.match(r'(.*?) We have|(.*?) \d+ (?:single|double|large|extra)',r)
      name=r[:60]
      ft=re.search(r'([\d,]+) feet²',r); m2=re.search(r'(\d+) m²',r)
      sz=round(int(ft.group(1).replace(',',''))*0.0929) if ft else (int(m2.group(1)) if m2 else None)
      pn=re.search(r'₪ ([\d,]+) per night',r)
      rows.append((name, 'dbl' if re.search(r'double bed|large double|king|queen',r,re.I) else '-', 'AC' if 'Air conditioning' in r else '', 'PB' if 'Private bathroom' in r else '', sz, pn.group(1) if pn else ''))
    rv=x.get('rev') or []
    soc=[re.sub(r'^.*?Reviewed: |Helpful Not helpful','',r)[:200] for r in rv if re.search(r'social|people|friends|common|vibe|atmosphere|chill|hang|pool|bar|community|meet',r,re.I)]
    print('##',x['n'],'| hub',x.get('hubkm'),'km |',x['score'],'/',x['r'],'| ₪',p,'/night | loc',re.findall(r'Location, ([\d.]+)',x.get('sub','')),'|',x['u'])
    for r in rows[:6]: print('   room:',r)
    for s in soc[:4]: print('   soc:',s)
