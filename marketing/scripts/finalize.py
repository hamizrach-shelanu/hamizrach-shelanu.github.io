import json,re,os,subprocess,hashlib,shutil,sys
S='/tmp/claude-0/s/132821562322/scratchpad';T=S+'/tt';SH=S+'/share'
sys.path.insert(0,S);from credov import make
CR=json.load(open(S+'/credits_new.json'))
V4=json.load(open(T+'/v4.json'));V5=json.load(open(T+'/v5.json'))
h=lambda k:hashlib.md5(k.encode()).hexdigest()[:6]
EN={'תאילנד':'thailand','וייטנאם':'vietnam','לאוס':'laos','קמבודיה':'cambodia','יפן':'japan','הודו':'india','סרי לנקה':'srilanka','פיליפינים':'philippines'}
DC={'לואנג פרבאנג':('לאוס','luangprabang'),'ואנג ויינג':('לאוס','vangvieng'),'4000 האיים':('לאוס','4000islands'),'סיאם ריפ':('קמבודיה','siemreap'),'הואה':('וייטנאם','hue'),'הוי אן':('וייטנאם','hoian'),'האנוי':('וייטנאם','hanoi'),'מאי צ׳או':('וייטנאם','maichau'),'סאפה':('וייטנאם','sapa'),'צ׳יאנג מאי':('תאילנד','chiangmai'),'קו טאו':('תאילנד','kohtao'),'קנדי':('סרי לנקה','kandy'),'אלה':('סרי לנקה','ella'),'פוג׳י':('יפן','mtfuji'),'קיוטו':('יפן','kyoto'),'ורנאסי':('הודו','varanasi')}
nos=lambda s:s.replace(' ','').replace('׳','').replace('־','')
def tags(countries,he=(),en=()):
    multi=len(countries)>1
    t=['#טיולאחריצבא']+(['#טיול_למזרח'] if multi else [f'#טיול_ל{nos(countries[0])}'])+['#'+nos(c) for c in countries]+['#'+nos(x) for x in he]+['#תרמילאים']
    t+=['#'+EN[c] for c in countries[:2]]+['#'+x for x in en]
    t+=['#asia' if countries and countries[0] in ('יפן','הודו') else '#southeastasia','#traveltiktok']
    out=[];[out.append(x) for x in t if x not in out];return ' '.join(out)
CAP={}
for k,v in V5.items():
    c=v['country'];CAP['l_'+h(k)]=f"{v['h1']} {v['h2']} 📌 שמרו לטיול ב{c}. ועוד {v['more']} {v['pl']} באתר, עם מחירים ומפה. הקישור בביו\n\n"+tags([c],(),('travel'+EN[c],))
for k,v in V4.items():
    c,e=DC[k];CAP['r_'+h(k)]=f"{v['hook']} 4 מקומות מהמדריך שלנו לטיול ב{c}, ועוד הרבה המלצות באתר 👇 הקישור בביו\n\n"+tags([c],(k,),(e,))
CAP['choose1']="כל כך הרבה מקומות שווים… אז איך יודעים לאן לטוס? 🤔 במדריך שלנו תופרים את הטיול למזרח במיוחד בשבילכם, לא מה שכולם עושים. חינם, הקישור בביו\n\n"+tags(['תאילנד','וייטנאם','לאוס','יפן'],('טיול_למזרח',),('backpacking',))
CAP['own1']="קו פנגן וקו טאו, בלי סטוק. צילמנו בעצמנו 🌴 כל ההמלצות על שני האיים לטיול בתאילנד, במדריך החינמי. הקישור בביו\n\n"+tags(['תאילנד'],('קופנגן','קוטאו'),('kohtao','kohphangan'))
CAP['m1']="15 שניות של המזרח 🔥 גשר הדרקון שיורק אש, מפלים טורקיז, שוק שהרכבת עוברת בתוכו. לאן טסים קודם? כתבו בתגובות 👇\n\n"+tags(['וייטנאם','לאוס','תאילנד','יפן'],('טיול_למזרח',),('backpacking',))
CAP['m2']="יש שוק בתאילנד שהדוכנים שלו עומדים על מסילת רכבת. ואז הרכבת מגיעה 🚆 שמרו לטיול בתאילנד.\n\n"+tags(['תאילנד'],('בנגקוק','מאקלונג'),('bangkok','maeklong'))
CAP['cq1']="כמה זמן אפשר להיות בתאילנד בלי ויזה? מאז 15.9.2026 ישראלים מקבלים 30 יום בלי ויזה, ולא 60. רוצים יותר? צריך ויזה מראש. ואל תשכחו את כרטיס ההגעה המקוון (TDAC), בחינם באתר הרשמי.\n\n"+tags(['תאילנד'],('ויזה','טיפים_לטיול'),('thailandvisa',))
CAP['cq2']="צריך ויזה לווייטנאם? ויזה אלקטרונית: 25$ לכניסה אחת, עד 90 יום. רק באתר הרשמי evisa.gov.vn. אתרי תיווך גובים הרבה יותר.\n\n"+tags(['וייטנאם'],('ויזה','טיפים_לטיול'),('vietnamvisa',))
CAP['cq3']="צריך ויזה לקמבודיה? ויזה אלקטרונית: 30$, עד 30 יום, ואפשר להאריך פעם אחת בפנום פן. באתר הרשמי evisa.gov.kh.\n\n"+tags(['קמבודיה'],('אנגקור','ויזה'),('angkorwat',))
CAP['cq4']="כמה עולה למשוך כסף בתאילנד? כל משיכה מכרטיס זר עולה בערך 220 באט, ולפעמים יותר. בדקו את העמלה על המסך לפני שמאשרים. ואם המכונה מציעה להמיר לשקלים, בוחרים באט.\n\n"+tags(['תאילנד'],('כסף','טיפים_לטיול'),())
CAP['cq5']="נוסעים על קטנוע בתאילנד עם רישיון רכב? בתאילנד קטנוע נחשב אופנוע. בלי דרגת אופנוע ברישיון ובבינלאומי, הביטוח עלול לא לכסות. שווה לבדוק בפוליסה לפני שעולים.\n\n"+tags(['תאילנד'],('קטנוע','ביטוחנסיעות','פאי'),())
CAP['tt1']="כמה עולה לילה במזרח? חדר זוגי עם מקלחת פרטית ומזגן, בפחות ממה שחשבתם 👀 כל הלינות עם ציון וביקורות במדריך החינמי. הקישור בביו\n\n"+tags(['תאילנד','וייטנאם','לאוס','סרי לנקה'],('לינה_זולה',),('budgettravel',))
CAP['tt2']="לאוס היא היעד שרוב המטיילים מדלגים עליו, וחבל. לאיזה מהם הייתם טסים? מסלול, לינות והמלצות לטיול בלאוס במדריך החינמי. הקישור בביו\n\n"+tags(['לאוס'],('לואנגפרבאנג','ואנגויינג'),('luangprabang',))
CAP['tt3']="טיול בווייטנאם מצפון לדרום: מהמפרץ בצפון עד הפנסים של הוי אן. המסלול המלא עם לינות ומחירים במדריך החינמי. הקישור בביו\n\n"+tags(['וייטנאם'],('הוייאן','האלונג'),('hoian','halongbay'))
CAP['g1']="נחשו כמה עולה לילה, לפני שהמחיר קופץ 👀 כמה מהם ניחשתם? כל הלינות, עם ציון וביקורות, במדריך החינמי. הקישור בביו\n\n"+tags(['תאילנד','וייטנאם','לאוס','סרי לנקה'],('לינה_זולה',),('budgettravel',))
CAP['g2']="12 מקומות במזרח שכדאי לראות פעם בחיים. לאיזה מהם הייתם טסים? כתבו מספר בתגובות 👇\n\n"+tags(['תאילנד','וייטנאם','יפן','הודו'],('טיול_למזרח',),('bucketlist',))
CAP['g3']="זה או זה, גרסת המזרח. ספרו בתגובות כמה פעמים בחרתם את העליון ⬆️\n\n"+tags(['תאילנד','וייטנאם','יפן'],('זהאוזה',),('thisorthat',))
# credits text (English, burned in)
def clean(n):
    n=re.sub(r'\[Tycho\].*','Tycho',n);n=n.replace('Romain Guy from San Francisco, USA','Romain Guy').replace('Steffen Schmitz (more photos)','Steffen Schmitz');return n.strip()
def parse(c):
    m=re.search(r'\n(?:קרדיט|תמונות)[^:]*:\s*(.+)$',c.strip(),re.S)
    if not m:return ''
    parts=[clean(p) for p in m.group(1).split(' · ')];out=[];[out.append(p) for p in parts if p and p not in out];return ' · '.join(out)
s=open(SH+'/index.html').read()
m=re.search(r'<script id="data" type="application/json">(.*?)</script>',s,re.S);d=json.loads(m.group(1))
SRC={};CRT={}
for k in d:
    for v in d[k]:
        i=v['id']
        if i=='promo':continue
        if i in CR:CRT[i]=CR[i].split(': ',1)[1].replace('Steffen Schmitz (more photos)','Steffen Schmitz') if CR[i] else ''
        else:CRT[i]=parse(v['c'])
        v['c']=CAP[i]
for k,v in V4.items():SRC['r_'+h(k)]=(f'{T}/recout/{k}.mp4',f"{S}/../tiktok_dummy",f'/home/user/tiktok/המלצות/לפי-יעד/{k}.mp4')
for k,v in V5.items():SRC['l_'+h(k)]=(f'{T}/listout/{k}.mp4','',f'/home/user/tiktok/המלצות/רשימות-לפי-מדינה/{k}.mp4')
SRC['choose1']=(T+'/choose1.mp4','','/home/user/tiktok/15-איך-בוחרים-לאן-לטוס.mp4')
names={'cq1':'7-שאלה-כמה-זמן-בתאילנד-בלי-ויזה','cq2':'8-שאלה-ויזה-לווייטנאם','cq3':'9-שאלה-ויזה-לקמבודיה','cq4':'10-שאלה-כספומט-בתאילנד','cq5':'11-שאלה-קטנוע-עם-רישיון-רכב','tt1':'1-כמה-עולה-לילה','tt2':'2-חמישה-מקומות-בלאוס','tt3':'3-וייטנאם-מצפון-לדרום','g1':'4-נחשו-כמה-עולה-לילה','g2':'5-12-מקומות-במזרח','g3':'6-זה-או-זה','m1':'12-המזרח-בתנועה','m2':'13-השוק-שהרכבת-עוברת-בו'}
os.makedirs(S+'/orig_share',exist_ok=True)
for i,n in names.items():
    o=f'{S}/orig_share/{i}.mp4'
    if not os.path.exists(o):shutil.copy(f'{SH}/{i}.mp4',o)
    SRC[i]=(o,'',f'/home/user/tiktok/{n}.mp4')
for i,(src,_,phone) in SRC.items():
    cr=CRT.get(i,'')
    assert os.path.exists(src),src
    if cr:make(src,f'{SH}/{i}.mp4','Credits (Wikimedia Commons): '+cr,crf=22 if i in names else 24)
    else:shutil.copy(src,f'{SH}/{i}.mp4')
    shutil.copy(f'{SH}/{i}.mp4',phone)
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss','3.2','-i',src,'-frames:v','1','-vf','scale=360:640','-q:v','4',f'{SH}/{i}-poster.jpg'],check=True)
    print('ok',i,os.path.getsize(f'{SH}/{i}.mp4')//1024,flush=True)
s=s[:m.start(1)]+json.dumps(d,ensure_ascii=False)+s[m.end(1):]
open(SH+'/index.html','w').write(s)
json.dump(CRT,open(S+'/credits_burned.json','w'),ensure_ascii=False,indent=0)
print('done')
