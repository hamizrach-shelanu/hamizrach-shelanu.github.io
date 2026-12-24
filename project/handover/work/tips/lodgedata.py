# window.__LODGE for the assistant: per destination, the site's lodgings with price, score, notes and coordinates.
import json,re,sys
A=json.load(open('lodge_links.json'));C=json.load(open('../lod/coords.json'))
out={};miss=[]
for t,ds in A.items():
  for d in ds:
    L=[]
    for l in d['L']:
      c=C.get(d['d']+'|'+l['n'],{});ll=c.get('ll')
      txt=re.sub(r'השוואת מחירים:.*?האתר של המקום עצמו\.','',l.get('c',''))
      if txt.startswith(l['n']): txt=txt[len(l['n']):]
      txt=re.sub(r'⭐ מועדפת|✅ הזמנו|מעל התקציב \(לפי מחיר משוער\)|אין מספיק ביקורות לסינון|למה במקום הזה:[^.]*\.?|(?<=Booking)(פייסבוק|אינסטגרם)+','',txt)
      u=next((h for h in l['h'] if '/hotel/' in h or 'airbnb' in h),'') or c.get('page','').replace('.en-gb.html','.html') or (l['h'][0] if l['h'] else '')
      nm=re.sub(r'(?<=[A-Za-z0-9)])[\u0590-\u05FF].*$','',l['n']).strip()
      txt=txt.split('המסמכים שלנו')[0].replace('לפתוח ב־Google Maps','').replace('לעמוד המקום ב־Booking','')
      x={'n':nm,'p':l['p'],'s':l['s'],'r':l['r'],'c':txt[:520],'u':u}
      if ll: la,lo=map(float,ll.split(','));x['la']=round(la,6);x['lo']=round(lo,6)
      else: miss.append(d['d']+'|'+l['n'])
      L.append(x)
    out[d['d']]=L
open('lodge-data.js','w').write('window.__LODGE = '+json.dumps(out,ensure_ascii=False).replace('<','\\u003c')+';\nreturn "lodge data";\n')
print(len(out),sum(len(v) for v in out.values()),'missing coords',len(miss));print('\n'.join(miss))
