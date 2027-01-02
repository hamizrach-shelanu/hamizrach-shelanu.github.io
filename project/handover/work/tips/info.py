# 2.1.2027: מידע מעשי לפני הנסיעה (גבולות, ימים, סים, ביטוח), סידור אפשרויות מעבר וניידות בלינות. אחרי fix204.py ולפני clean.py
import sys,json,re,os
import tpx
p=sys.argv[1];s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:80],s.count(a));s=s.replace(a,b)
D=json.JSONDecoder()
def sub_json(anchor,start,fn):
    global s
    i=s.index(anchor)+len(anchor);i=s.index(start,i-1);v,n=D.raw_decode(s[i:]);s=s[:i]+json.dumps(fn(v),ensure_ascii=False)+s[i+n:]
# ---- מעברי גבול ----
TH=["דרכון, מומלץ בתוקף לחצי שנה לפחות","אישור TDAC, שממלאים בחינם בתוך 72 השעות שלפני המעבר","כרטיס יציאה מתאילנד בתוך 30 יום","הזמנת לינה ללילות הראשונים","הוכחה שיש כסף לטיול, אם יבקשו"]
LA=["דרכון בתוקף ליותר מ־180 יום","40 דולר במזומן, בשטרות חדשים ושלמים","תמונת פספורט","כתובת הלינה הראשונה","אחרי המעבר שומרים את פתק הכניסה עד היציאה מלאוס"]
LAE="ויזה אלקטרונית: מכתב האישור מודפס. היא לכניסה אחת"
KH=["דרכון","30 עד 35 דולר במזומן ותמונת פספורט לוויזה בהגעה","כרטיס e-Arrival בחינם. ביבשה לא תמיד מבקשים, עדיף למלא","לפעמים מבקשים גם כרטיס יציאה"]
VN=["דרכון, עם אותם פרטים כמו בוויזה","ויזה אלקטרונית מודפסת, שרשום בה המעבר הזה","הצהרת ההגעה המקוונת: כדאי למלא לפני ולשמור צילום מסך של הקוד"]
W="מלאוס לתאילנד ביבשה: מטיילים ישראלים דיווחו בחודשים האחרונים שלא נתנו להם להיכנס, ובמדריך של המזרחניק ממליצים לטוס בכיוון הזה. לא מצאנו הודעה רשמית על כך. מתאילנד ללאוס עוברים כרגיל."
SHOW={
"thla":[["לכניסה ללאוס",LA+[LAE]],["לכניסה לתאילנד",TH]],
"thla4":[["לכניסה ללאוס",LA],["לכניסה לתאילנד",TH]],"thla3":[["לכניסה ללאוס",LA],["לכניסה לתאילנד",TH]],
"thla2":[["לכניסה ללאוס",LA+[LAE]],["לכניסה לתאילנד",TH]],
"vnkh":[["לכניסה לקמבודיה",KH],["לכניסה לווייטנאם",VN]],"vnkh2":[["לכניסה לקמבודיה",KH],["לכניסה לווייטנאם",VN]],"vnkh3":[["לכניסה לקמבודיה",KH],["לכניסה לווייטנאם",VN]],
"vnla2":[["לכניסה ללאוס",LA],["לכניסה לווייטנאם",VN]],
"lavn":[["לכניסה ללאוס",["דרכון בתוקף ליותר מ־180 יום","ויזה ללאוס שהוצאתם מראש בשגרירות"]],["לכניסה לווייטנאם",VN]],
"lakh":[["לכניסה ללאוס",LA],["לכניסה לקמבודיה",["דרכון","ויזה אלקטרונית מודפסת","כרטיס e-Arrival בחינם. ביבשה לא תמיד מבקשים, עדיף למלא","לפעמים מבקשים גם כרטיס יציאה"]]]}
CO={
"thla":"רכבת תאילנד (SRT), ישירות מבנגקוק. הכי פשוט, כי ישנים ברכבת.",
"vnkh":"Giant Ibis היא החברה עם הביקורות הכי טובות בקו הזה. Mekong Express זולה ויוצאת לעיתים קרובות, אבל צפופה יותר.",
"vnkh2":"הסירות של Hang Chau ושל Victoria.",
"vnkh3":"את הסירה לפו קווק מפעילה Superdong.",
"vnla2":"לא מצאנו כאן חברה עם מספיק ביקורות טובות, אז קונים דרך הלינה ושואלים על האוטובוס.",
"lakh":"לא מצאנו כאן חברה עם ביקורות טובות באמת. בחברה הגדולה בקו, Asia Van Transfer, הביקורות מעורבות."}
def bfix(B):
    assert len(B)==11
    for b in B:
        k=b['id']
        if k in SHOW:b['show']=SHOW[k]
        if k in CO:b['co']=CO[k]
        if k=='thla2':b['warn']=W
        elif k in('thla','thla3','thla4'):b['warn']=W+" "+b['warn']
        if k=='thla':b['price']='מיטה ברכבת הלילה כ־900 עד 1,000 באט.'
    return B
i=s.index('"id": "thkh"');assert s[i-2:i]=='[{';j=i-2;v,n=D.raw_decode(s[j:]);s=s[:j]+json.dumps(bfix(v),ensure_ascii=False)+s[j+n:]
rep('.map(r => `<p class="bz-l"><b>${r[0]}:</b> ${esc(r[1])}</p>`).join("")}${x.warn ?','.map(r => `<p class="bz-l"><b>${r[0]}:</b> ${esc(r[1])}</p>`).join("")}${x.co ? `<p class="bz-l"><b>עם מי:</b> ${esc(x.co)}</p>` : ""}${(x.show || []).map(g => `<div class="bz-sh"><b>מה להראות ${esc(g[0])}:</b><ul>${g[1].map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`).join("")}${x.warn ?')
rep("וגשרי הידידות 1, 2 ו־4; לא בגשר 3)","גשרי הידידות 1, 2 ו־4 ותחנות הרכבת קהמסוואט ובוטן; לא בגשר 3)")
rep("בהגעה בערך 30 עד 45 דולר במזומן","בהגעה 40 דולר במזומן לישראלים, לפי המזרחניק")
# ---- דרכון לתאילנד ----
rep('"בתוקף לכל השהייה, בלי קרעים ובלי כתמים. עם דרכון פגום לא נכנסים."','"מומלץ שיהיה בתוקף לחצי שנה לפחות, בלי קרעים ובלי כתמים. עם דרכון פגום לא נכנסים."')
# ---- כרטיסים ב"לפני הנסיעה" ----
rep('["pack", "pack", "מה לארוז", "רשימה לסמן"]]','["pack", "pack", "מה לארוז", "רשימה לסמן"], ["bord", "docs", "גבולות ביבשה", "מה להראות ועם מי לעבור"], ["sim", "chat", "סים לכל מדינה", "חברה, מחיר ואיפה קונים"]]')
rep('"ויזה וטיסה", "בדיקה לפי מדינה וימים"','"ויזה וטיסה", "כמה ימים מותר בכל מדינה"')
rep('"בריאות וביטוח", "חיסונים ומה לבדוק בביטוח"','"בריאות וביטוח", "חיסונים והשוואת ביטוחים"')
rep('const btEl = k => k === "visa" ?','const btEl = k => k === "bord" || k === "sim" ? document.getElementById("bt-" + k) : k === "visa" ?')
rep('  const ft = btEl("visa"); if (!ft) return;\n','  const ft = btEl("visa"); if (!ft) return;\n  try { window.__ifPut && window.__ifPut(ft); } catch (e) {}\n')
# ---- דרכים לעבור ----
OV={'ויינטיאן|ואנג ויינג':{2:(20,None)},'לואנג פרבאנג|לואנג נאמתה':{0:(None,150)},'ויינטיאן|הלופ של פקסה / רמת בולאבן':{1:(None,600)},
'סאפה|מאי צ׳או':{2:(None,705)},'הואה|הוי אן':{0:(None,165),3:(80,240)},'הוי אן|הו צ׳י מין':{0:(277,None)},'הו צ׳י מין|קאן תו':{1:(None,270)},'הוי אן|דאלאת':{0:(None,240)},
'צ׳יאנג מאי|פאי':{2:(None,210)},'פאי|קו טאו':{0:(None,2160),1:(None,2160),2:(None,2340)},'קורון|אל נידו':{3:(None,4320),4:(None,5760),5:(None,7200)},
'קנדי|אלה':{0:(None,300)},'מיריסה / גאל|קולומבו':{2:(None,180)},'קו רונג|קמפוט':{0:(205,None)},
'רישיקש|פושקר':{1:(29,930)},'דלהי|ורנאסי':{1:(None,270)},'דרום גואה – פלולם|גוקרנה':{0:(None,105)},'המפי|ורקלה':{1:(None,1410)},
'מנאלי העתיקה|קסול ועמק פרווטי':{0:(5,None)},'דרמקוט ומקלאוד גאנג׳|ביר':{1:(10,None)},'פוג׳י – קוואגוצ׳יקו|טקאיאמה':{2:(None,450)},'טוקיו|קיוטו':{0:(None,135)},'טוקיו|סאפורו':{0:(None,110)}}
SKIP='פנום פן|קמפוט / קו רונג';seen=set();cnt=[0,0,0]
def tfix(T):
    for c,x in T.items():
        for k,l in x.items():
            if k in OV: seen.add(k)
            if len(l)<2 or k==SKIP: continue
            V=[]
            for i,o in enumerate(l):
                a,b=tpx.cost(o['p']),tpx.mins(o['t']);q=OV.get(k,{}).get(i,(None,None));o['k']=[q[0] if q[0] is not None else a,q[1] if q[1] is not None else b];V.append(o['k']);cnt[0]+=1
            for d,lab,gap in((0,'הכי זול',1.1),(1,'הכי מהיר',1.1)):
                z=sorted((v[d],i) for i,v in enumerate(V) if v[d] is not None)
                if len(z)==len(l) and z[1][0]>=z[0][0]*gap: l[z[0][1]].setdefault('g',[]).append(lab);cnt[d+1]+=1
    return T
sub_json('window.__TP=','{',tfix);assert seen==set(OV),set(OV)-seen
rep('const opt = o => `<div class="tp-o${o.best ? " best" : ""}"><b>${esc(o.m)}</b>${o.best ? `<span class="tp-best">הכי נוח</span>` : ""}','const opt = (o, i) => `<div class="tp-o${o.best ? " best" : ""}" data-i="${i}" data-c="${o.k && o.k[0] != null ? o.k[0] : ""}" data-t="${o.k && o.k[1] != null ? o.k[1] : ""}" data-b="${o.best ? 0 : 1}"><b>${esc(o.m)}</b>${o.best ? `<span class="tp-best">הכי נוח</span>` : ""}${(o.g || []).map(t => `<span class="tp-g">${t}</span>`).join("")}')
rep('<div class="tp-list">${os.map(opt).join("")}','<div class="tp-list">${window.__tpCh(os)}<div class="tp-m">${os.map(opt).join("")}</div>')
# ---- ניידות בלינות ----
mob=json.load(open('mob.json',encoding='utf8'))
TX={'W':'🚶 אפשר ברגל: המרכז בהליכה','C':'🚶 מסביב ברגל, לשאר העיר רכבת או מונית','M':'🚶 אפשר ברגל, כ־10 עד 20 דק׳ למרכז','S':'🛵 צריך קטנוע או מונית','T':'🚶 התחנה ברגל, לאטרקציות רכבת או אוטובוס'}
rep("d.lastChild.textContent='מתאים '+m[2];","d.lastChild.textContent='מתאים '+m[2];{const q=MOB[m[0]];if(q){const z=document.createElement('small');z.className='gd-mob';z.textContent=MOT[q];d.appendChild(z);}}")
rep("const apply=()=>{for(const l of document.querySelectorAll('.gd-lodge')){if(l.querySelector('.gd-fit'))","const MOB=%s,MOT=%s;\nconst apply=()=>{for(const l of document.querySelectorAll('.gd-lodge')){if(l.querySelector('.gd-fit'))"%(json.dumps(mob,ensure_ascii=False),json.dumps(TX,ensure_ascii=False)))
# ---- סים בתאילנד ----
i=s.index('סים של dtac: 199 באט ל־30 יום');j=s.index('"',i)
s=s[:i]+'סים של True ב־⁦7-Eleven⁩: 200 או 350 באט לחודש, עם גלישה ללא הגבלה או 30GB. לא תמיד הוא מוצג, אז מבקשים מהמוכר. חייבים דרכון מקורי וצילום פנים, ולא בכל סניף מפעילים לדרכון זר. אם לא, הולכים לחנות של True‑dtac או לדוכן בשדה.'+s[j:]
k=s.index('"סים dtac, 30 יום, 30GB"');e=s.index('}',k);seg=s[k:e]
seg=seg.replace('סים dtac, 30 יום, 30GB','סים True ב־⁦7-Eleven⁩, חודש');seg=re.sub(r'("p": ?")[^"]*',r'\g<1>200–350 THB',seg);seg=re.sub(r'("n": ?")[^"]*',r'\g<1>לא בכל סניף מפעילים לדרכון זר',seg);s=s[:k]+seg+s[e:]
s=s.replace('יקר בהרבה מהסים של dtac','יקר בהרבה מהסים של ⁦7-Eleven⁩')
# ---- מחיר לינה ממוצע, לפי הלינות שבמדריך ----
for a,b in(("לינה כ־91 ₪","לינה כ־100 ₪"),("לינה כ־73 ₪ בממוצע, הכי זול ברשימה","לינה כ־75 ₪ ללילה בממוצע"),("לינה כ־121 ₪ ללילה","לינה כ־140 ₪ ללילה בממוצע"),("לינה כ־155 ₪ ללילה בממוצע","לינה כ־125 ₪ ללילה בממוצע")): rep('cost:"'+a if 'cost:"'+a in s else a,('cost:"' if 'cost:"'+a in s else '')+b)
rep('כ־172 ₪ ללילה לחדר זוגי, בחמש הלינות שכבר במדריך. בלי AC 2 Resort הממוצע יורד לכ־140 ₪.','כ־125 ₪ ללילה לחדר זוגי, לפי 40 הלינות שבמדריך.')
# ---- פס המחירים ----
rep('const lo = g.querySelector(":scope>.gd-lodges"); if (!lo) continue;\n    const have','const lo = g.querySelector(":scope>.gd-lodges") || g.querySelector(":scope>.ins-lodge"); if (!lo) continue;\n    const have')
rep('הפס מראה את הטווח במקום הזה, לא מחיר מדויק.','הפס מראה את כל המקומות ביעד, והנקודות הן הלינות שבמדריך, שרובן זולות יותר.')
# ---- כתיב ומפה ----
s=s.replace('קאו סאן','קאוסאן')
for i_,xy in{'r3-jodd-fairs-ratchada':[13.768167,100.570917],'r3-chatuchak-weekend-market':[13.800265,100.551122],'r3-mae-varee':[13.723971,100.579329]}.items():
    t='"bkk-octave": [';assert s.count(t)==1,s.count(t);s=s.replace(t,'"%s": %s, %s'%(i_,json.dumps(xy),t))
mp=os.path.join(os.path.dirname(p),'maps.json');M=json.load(open(mp,encoding='utf8'))
print('pin',M['בנגקוק']['pins'].get('bkk-octave'))
M['בנגקוק']['pins'].update({'r3-jodd-fairs-ratchada':[13.768167,100.570917],'r3-chatuchak-weekend-market':[13.800265,100.551122],'r3-mae-varee':[13.723971,100.579329]});json.dump(M,open(mp,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
rep("(async()=>{const __log=[];\n","(async()=>{const __log=[];\n"+open('info.src.js',encoding='utf8').read()+"\n")
open(p,'w',encoding='utf8').write(s);print('info ok',cnt,len(mob))
