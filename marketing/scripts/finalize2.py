import json,re,os,subprocess,hashlib,shutil,sys
S='/tmp/claude-0/s/132821562322/scratchpad';T=S+'/tt';SH=S+'/share';P='/home/user/tiktok'
sys.path.insert(0,S);from credov import make
exec(open(S+'/crmap.py').read().split('V4=json.load')[0])
exec(open(S+'/finalize.py').read().split('CAP={}')[0].split('from credov import make')[1])  # tags(), V4,V5,h,EN
CB=json.load(open(S+'/credits_burned.json'))
V3=json.load(open(T+'/v3.json'))
def crk(keys):
    out=[]
    for k in keys:
        w=who(k)
        if w and w not in out:out.append(w)
    assert not [w for w in out if isinstance(w,str)],out
    return ', '.join(f"{re.sub(r'^This Photo was taken by ([^.]+)\..*',r'\1',a,flags=re.S).strip()} ({l})" for a,l in out)
def enc(src,i,phone,cr,crf_sh):
    os.makedirs(os.path.dirname(phone),exist_ok=True)
    if cr:
        make(src,phone,'Credits (Wikimedia Commons): '+cr,crf=22,top=1490,fs=19,wrapw=80)
        make(src,f'{SH}/{i}.mp4','Credits (Wikimedia Commons): '+cr,crf=crf_sh,top=1490,fs=19,wrapw=80)
    else:
        subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',src,'-c:v','libx264','-crf','22','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart','-an',phone],check=True)
        subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',src,'-c:v','libx264','-crf',str(crf_sh),'-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart','-an',f'{SH}/{i}.mp4'],check=True)
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss','3.2','-i',src,'-frames:v','1','-vf','scale=360:640','-q:v','4',f'{SH}/{i}-poster.jpg'],check=True)
    print('ok',i,os.path.getsize(f'{SH}/{i}.mp4')//1024,flush=True)
mode=sys.argv[1]
s=open(SH+'/index.html').read();m=re.search(r'<script id="data" type="application/json">(.*?)</script>',s,re.S);d=json.loads(m.group(1))
if mode in('rl','all'):
    for k in V4:
        if k.startswith('a_'):continue
        i='r_'+h(k);enc(f'{T}/{k}.mp4',i,f'{P}/המלצות/לפי-יעד/{k}.mp4',CB.get(i,''),28)
    for k in V5:
        i='l_'+h(k);enc(f'{T}/{k}.mp4',i,f'{P}/המלצות/רשימות-לפי-מדינה/{k}.mp4',CB.get(i,''),28)
if mode in('new','all'):
    TIPS={'tip_th':('תאילנד','סים, כסף וקטנוע בתאילנד',"סים, כספומט וקטנוע בתאילנד: מה צריך לדעת לפני שנוחתים 📌 שמרו לטיול. עוד טיפים לכל מדינה במדריך החינמי, הקישור בביו",('טיפים_לטיול','סים'),('thailandtips',)),
     'tip_vn':('וייטנאם','סים, כסף וקטנוע בווייטנאם',"איפה קונים סים בווייטנאם בלי לשלם פי 3, ואיזה כספומט לא לוקח עמלה 📌 שמרו לטיול. עוד טיפים במדריך החינמי, הקישור בביו",('טיפים_לטיול','סים'),('vietnamtips',)),
     'tip_la':('לאוס','סים וכסף בלאוס',"סים וכסף בלאוס: מה כדאי לדעת לפני שמגיעים 📌 שמרו לטיול. עוד טיפים במדריך החינמי, הקישור בביו",('טיפים_לטיול',),('laostravel',)),
     'tip_kh':('קמבודיה','כסף וסים בקמבודיה',"בקמבודיה משלמים בדולר, אבל לא בכל שטר 💵 מה צריך לדעת לפני שמגיעים. עוד טיפים במדריך החינמי, הקישור בביו",('טיפים_לטיול',),('cambodiatravel',)),
     'tip_jp':('יפן','גלישה וכסף ביפן',"eSIM, מזומן וטיפים ביפן: מה צריך לדעת לפני הטיסה 🇯🇵 שמרו לטיול. עוד טיפים במדריך החינמי, הקישור בביו",('טיפים_לטיול',),('japantravel',))}
    AR={'a_kpg':('תאילנד','קופנגן','kohphangan'),'a_kt':('תאילנד','קוטאו','kohtao'),'a_bkk':('תאילנד','בנגקוק','bangkok'),'a_cm':('תאילנד','ציאנגמאי','chiangmai'),'a_pai':('תאילנד','פאי','pai'),
        'a_nb':('וייטנאם','ניןבין','ninhbinh'),'a_ha':('וייטנאם','הוייאן','hoian'),'a_pq':('וייטנאם','פוקווק','phuquoc'),'a_sg':('הפיליפינים','שירגאו','siargao'),'a_sr':('קמבודיה','סיאםריפ','siemreap'),
        'a_dd':('לאוס','דונדט','4000islands'),'a_gm':('סרי לנקה','מיריסה','mirissa')}
    EN.update({'הפיליפינים':'philippines'})
    d['T']=[];d['A']=[];d['D']=[]
    for n,(i,(c,t,cap,he,en)) in enumerate(TIPS.items(),1):
        v=V3[i];cr=crk(['clip:'+x for x in v['clips']])
        nm=f'טיפים/{n}-{t.replace(", ","-").replace(" ","-")}.mp4';enc(f'{T}/{i}.mp4',i,f'{P}/{nm}',cr,26)
        d['T'].append(dict(id=i,t=t,d=f'כ־{round(481/30)} שניות · {c} · בלי צליל',f=i+'.mp4',n=nm.split('/')[-1],c=cap+'\n\n'+tags([c],he,en)))
    for i,(c,he,en) in AR.items():
        v=V4[i];cr=crk(v['bg']) if v['bg'] else ''
        nm=f'איפה-לישון/{v["dest"]}.mp4';enc(f'{T}/{i}.mp4',i,f'{P}/{nm}',cr,28)
        areas=' · '.join(r['n'] for r in v['recs'])
        cap=f"{v['hook']} {areas}. לכל אזור הוייב שלו, ומה שמתאים לחבר׳ה אחרים לא בהכרח מתאים לכם 🛏️ כל הלינות ב{v['dest']}, עם מחירים וביקורות, במדריך החינמי. הקישור בביו"
        d['A'].append(dict(id=i,t=v['hook'],d=f"{len(v['recs'])} אזורים · עם דוגמה ומחיר · בלי צליל",f=i+'.mp4',n=v['dest']+'.mp4',c=cap+'\n\n'+tags([c],(he,'לינה'),(en,))))
    DM={'d_asst':('העוזר של האתר',"שואלים את האתר מה עושים בשירגאו, איפה לישון בפאי בפחות מ־100 ₪, וצריך ויזה לתאילנד, ומקבלים תשובה מתוך המדריך 🤯 חינם, הקישור בביו",'1-העוזר-של-האתר'),
        'd_quiz':('השאלון: איזה יעד מתאים לכם?',"לא יודעים לאן לטוס? 7 שאלות קצרות באתר, ומקבלים איזה יעד הכי מתאים לכם 🌏 חינם, הקישור בביו",'2-השאלון-איזה-יעד'),
        'd_route':('מסלול לחודש בלחיצה',"בוחרים מדינות, כמה זמן ואיזה קצב, ומקבלים מסלול עם תאריכים ולינות שנבדקו 🗺️ חינם, הקישור בביו",'3-בונים-מסלול')}
    for i,(t,cap,nm) in DM.items():
        dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{S}/demo/{i}.mp4'],capture_output=True,text=True).stdout)
        enc(f'{S}/demo/{i}.mp4',i,f'{P}/הדגמות-מהאתר/{nm}.mp4','',27)
        d['D'].append(dict(id=i,t=t,d=f'{round(dur)} שניות · הקלטת מסך אמיתית של האתר · בלי צליל',f=i+'.mp4',n=nm+'.mp4',c=cap+'\n\n'+tags(['תאילנד','וייטנאם','לאוס'],('טיול_למזרח','טיפים_לטיול'),('backpacking',))))
    if '<div class="grid" id="g-D">' not in s:
        s=s.replace('<h3 class="sub">חדשים</h3><div class="grid" id="g-N"></div>','<h3 class="sub">חדשים</h3><div class="grid" id="g-N"></div>\n<h3 class="sub">הדגמות מהאתר</h3><div class="grid" id="g-D"></div>\n<h3 class="sub">טיפים לפי מדינה: סים, כסף וקטנוע</h3><div class="grid" id="g-T"></div>\n<h3 class="sub">איפה לישון בכל יעד</h3><div class="grid" id="g-A"></div>')
        s=s.replace("['O','N','L','R','Q','G'].forEach","['O','N','D','T','A','L','R','Q','G'].forEach")
    m=re.search(r'<script id="data" type="application/json">(.*?)</script>',s,re.S)
    c=open(P+'/כיתובים.txt').read().split('\n\n===== הדגמות מהאתר')[0]
    for g,title in [('D','הדגמות מהאתר'),('T','טיפים לפי מדינה'),('A','איפה לישון')]:
        c+=f"\n\n===== {title} =====\n"+''.join(f"\n[{v['t']}]\n{v['c']}\n" for v in d[g])
    open(P+'/כיתובים.txt','w').write(c)
s=s[:m.start(1)]+json.dumps(d,ensure_ascii=False)+s[m.end(1):];open(SH+'/index.html','w').write(s)
print('done')
