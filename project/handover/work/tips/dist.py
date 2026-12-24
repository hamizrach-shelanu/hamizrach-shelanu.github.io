import json,re,ast,math,sys
sys.path.insert(0,'.');from dist_land import L
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
i=s.index('window.__RECS=');j=s.index('\n',i)
raw=s[i+len('window.__RECS='):j];semi=raw.endswith(';')
R=json.loads(raw.rstrip(';'))
M=json.load(open('out/maps.json'))
def hv(a,b):
  p1,p2=map(math.radians,(a[0],b[0]));dl=math.radians(b[1]-a[1]);dp=p2-p1
  return 2*6371*math.asin(math.sqrt(math.sin(dp/2)**2+math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2))
def r5(m):return max(5,int(round(m/5.0))*5)
def tm(m):
  if m<55:return 'כ־%d דק׳'%r5(m)
  h=m/60;q=round(h*2)/2
  names={1:'כשעה',1.5:'כשעה וחצי',2:'כשעתיים',2.5:'כשעתיים וחצי'}
  return names.get(q,'כ־%s שעות'%(str(int(q)) if q==int(q) else '%d וחצי'%int(q)))
def mi(name): return ('מ־'+name) if re.match(r'[A-Za-z]',name) else 'מ'+name
def bi(name):
  if re.match(r'[A-Za-z]',name): return 'ב־'+name
  if name.startswith('האבלוק'):return 'ב'+name
  if name.startswith('הקברים'):return 'באזור '+name
  return 'ב'+(name[1:] if name.startswith('ה') else name)
def parse(d):
  polys=[]
  for sub in re.findall(r'M[^MZ]*',d):
    pts=[tuple(map(float,p.split())) for p in re.findall(r'-?[\d.]+ -?[\d.]+',sub.replace('L',' L').replace('M','').replace('L',','))] if False else None
    nums=list(map(float,re.findall(r'-?[\d.]+',sub)))
    polys.append(list(zip(nums[0::2],nums[1::2])))
  return polys
def inside(pt,poly):
  x,y=pt;c=False;n=len(poly)
  for k in range(n):
    x1,y1=poly[k];x2,y2=poly[(k+1)%n]
    if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1:c=not c
  return c
def area_of(d,ll):
  m=M[d];bb=m['bb'];bb=ast.literal_eval(bb) if isinstance(bb,str) else bb
  W=float(m['w']);H=float(m['h']);areas=m.get('areas',[]);areas=ast.literal_eval(areas) if isinstance(areas,str) else areas
  x=(ll[1]-bb[0])*W/(bb[2]-bb[0]);y=(bb[3]-ll[0])*H/(bb[3]-bb[1])
  for a in areas:
    if any(inside((x,y),p) for p in parse(a['d'])):return a['n']
  return None
# manual texts for recs without a map pin (lodging names removed)
MAN={
"cor-kayangan":"כ־6 ק״מ מהעיירה קורון, רק בסירה (טיול מאורגן שיוצא מהעיירה)",
"cor-siete":"כ־4 ק״מ מהעיירה קורון, בסירה מהעיירה",
"kt-nangyuan":"באי קו נאנג יואן, סירת מונית מסאירי או ממאה האד, כ־15 דק׳",
"kt-monsoon":"בסאירי, ליד החוף הראשי",
"cm-inthanon":"כ־75 ק״מ מהעיר, כשעתיים בקטנוע",
"pai-banrakthai":"כ־75 ק״מ מהעיירה, כשעתיים בקטנוע",
"cor-malcapuya":"כ־30 ק״מ מהעיירה קורון, רק בסירה (טיול מאורגן שיוצא מהעיירה)",
"bor-paraw":"יוצא מ־White Beach",
"bor-ariels":"כ־15 ק״מ מ־White Beach, רק בסירה (טיול מאורגן שיוצא מהאי)",
"vte-yopi":"כ־4 ק״מ ממרכז העיר, כ־15 דק׳ בקטנוע",
"vv-adams-climbing":"המשרד בעיירה ואנג ויינג; יוצאים משם לסלעים",
"vv-v-coffee":"באזור העיירה ואנג ויינג",
"vv-golden-bamboo":"באזור העיירה ואנג ויינג",
"lp-grasshopper-yoga":"בעיר לואנג פרבאנג",
"lp-kuang-si":"כ־30 ק״מ מהעיר, כ־55 דק׳ בקטנוע",
"nk-100-waterfalls":"יוצא מהכפר נונג קיאו",
"nk-toon-poh":"בכפר נונג קיאו",
"nk-muang-ngoi":"כ־25 ק״מ מנונג קיאו, כ־50 דק׳ בקטנוע",
"kr-long-set":"באי קו רונג, רק בסירה מקמפוט או מסיהאנוקוויל",
"kp-kayak-co":"כ־8 ק״מ מקמפוט, כ־20 דק׳ בקטנוע",
"kd-terrazza":"בקנדי",
"el-liptons-seat":"כ־15 ק״מ מאלה, כ־35 דק׳ בקטנוע",
"cm-negombo":"כ־40 ק״מ ממרכז קולומבו, כשעה ברכב",
"han-bancong":"מול אגם הואן קיאם",
"han-ha-long":"כ־170 ק״מ מהאנוי, כ־4 וחצי שעות בקטנוע",
"han-ninh-binh-day":"כ־110 ק״מ מהאנוי, כ־3 שעות בקטנוע",
"hg-happii-loop":"בעיר הא ג׳יאנג",
"sp-smile":"במרכז סאפה",
"sp-green-valley":"מחוץ לעיר סאפה, כ־10 דק׳ בקטנוע מהמרכז",
"sp-chabad":"במרכז סאפה",
"mc-no9-bistro":"בעיירה מאי צ׳או",
"mc-pu-luong":"כ־30 ק״מ ממאי צ׳או, כשעה בקטנוע",
"mc-hang-kia":"כ־25 ק״מ ממאי צ׳או, כ־50 דק׳ בקטנוע",
"nb-at-where":"בטאם קוק",
"nb-tam-coc-kitchen":"בטאם קוק",
"nb-duck-farm":"באזור טאם קוק",
"ha-basket-boat":"כ־3 ק״מ מהעיר העתיקה, כ־10 דק׳ בקטנוע",
"hcm-hong-phat":"כ־3 ק״מ ממרכז העיר, כ־10 דק׳ בקטנוע",
"hcm-ben-tre":"כ־90 ק״מ מהו צ׳י מין, כ־2 וחצי שעות בקטנוע",
"ct-tra-su":"כ־130 ק״מ מקאן תו, כ־3 וחצי שעות בקטנוע",
"pq-sunset-snorkel":"יוצא מדרום האי",
"pq-soma-yoga":"בפו קווק",
"pq-aroma":"בפו קווק",
"pq-mi-te":"בפו קווק",
}
out=[];used=set()
for d,Lst in R.items():
  if d=='קו פנגן' or d not in L:continue
  n,la,lo,_=L[d]
  pins=M[d]['pins'];pins=ast.literal_eval(pins) if isinstance(pins,str) else pins
  for x in Lst:
    old=x.get('dist','')
    if not re.search(r'מ־[A-Za-z]',old):continue
    if x['id'] in MAN: new=MAN[x['id']];used.add(x['id']);x['far']=bool(re.search(r'ק״מ',new) and int(re.search(r'(\d+)',new).group(1))>=10)
    elif x['id'] in pins:
      p=pins[x['id']];k=hv((la,lo),p);road=k*(1.3 if k<8 else 1.35)
      if k<0.15: base='ממש ליד '+n
      elif road<=1.8: base='כ־%d דק׳ ברגל %s'%(r5(road/4.5*60),mi(n))
      else:
        km=('%.1f'%road).replace('.0','') if road<3 else str(int(round(road)) if road<20 else int(round(road/5)*5))
        base='כ־%s ק״מ %s, %s בקטנוע'%(km,mi(n),tm(road/28*60+3))
      a=area_of(d,p)
      if a and re.search(r'Pai Canyon|Bamboo Bridge|Kayangan|Siete Pecados|Nam Xay|Blue Lagoon|Puka|Tanote|Trang An|Mount Lavinia|An Bang|Sao Beach|Cai Rang|White Beach Boracay|Nang Yuan',x['n']):a=None
      new=(bi(a)+' · '+base) if a and k>=0.15 else base
      x['far']=road>=10
    else:
      print('NO RULE',d,x['id'],old);continue
    x['dist']=new;out.append((d,x['n'][:30],old,new))
assert used==set(MAN),set(MAN)-used
for o in out:print(' | '.join(o))
print(len(out))
NOR="לא מצאנו ציון ביקורות. כדאי להציץ בגוגל לפני שהולכים"
nat={"חוף","שוק"};marked=[]
for x in R['קו פנגן']:
  if x.get('m'):continue
  if x['id']=='kpg-tomorrowx':x['m']="ציון 4.7 · 899 ביקורות (לפי אתר שמרכז ביקורות)";marked.append(x['n']);continue
  if (x['cat'] in nat and x['id']!='kpg-flamingo') or x['id']=='kpg-khao-ra':continue
  x['m']=NOR;marked.append(x['n'])
print('marked',len(marked),marked)
s=s[:i]+'window.__RECS='+json.dumps(R,ensure_ascii=False,separators=(',',':'))+(';' if semi else '')+s[j:]
assert s.count('רחוק מהלינה')==1;s=s.replace('רחוק מהלינה','רחוק מהמרכז')
left=re.findall(r'"dist":"[^"]*מ־[A-Z][^"]*"',s);print('left',left)
open(dst,'w').write(s)
