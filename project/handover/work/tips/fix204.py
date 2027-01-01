# 1.1.2027: מחירי תחבורה/סים/כניסות מעודכנים, ושערי מטבע אחידים (31.12.2026) במחשבון ובכל ההמרות שבטקסט
import sys,re
p=sys.argv[1];b=open(p,encoding='utf8').read()
def pr(item,new,note=None,cnt=1):
    """מחליף מחיר (ואם נמסר, הערה) של שורה בטבלת המחירים לפי שם הפריט"""
    global b
    pat=re.compile(r'("i":"'+re.escape(item)+r'[^"]*","p":")((?:[^"\\]|\\.)*)(","n":")((?:[^"\\]|\\.)*)(")')
    b,n=pat.subn(lambda m:m[1]+new+m[3]+(m[4] if note is None else note)+m[5],b)
    assert n==cnt,(n,item)
def rep(a,c,cnt=1):
    global b
    n=b.count(a);assert n==cnt,(n,a[:80]);b=b.replace(a,c)
# לאוס
pr('סים תיירים (Unitel','כ־85,000 קיפ ל־7 ימים (10GB)','כ־250,000 קיפ ל־30 יום')
rep('חבילה של 10GB עולה בערך 45,000–85,000 קיפ, לפי החברה והתוקף.','חבילת תיירים של 10GB לשבוע עולה כ־85,000 קיפ, וחבילה ל־30 יום כ־250,000 קיפ.')
pr('כניסה לתצפית פה דאנג','כ־40,000–50,000 קיפ')
pr('כניסה לתצפית Sleeping Lady','כ־20,000–30,000 קיפ')
pr('מיניוואן מלואנג פרבאנג','כ־150,000–270,000 קיפ לאדם (בערך)')
b,n=re.subn(r'("i":"קטנוע ליום","p":")כ־150,000–300,000 קיפ','\\1כ־80,000–200,000 קיפ',b);assert n==1,n
# וייטנאם
pr('שייט טראנג אן','כ־300,000 VND לאדם','המחיר מ־1.1.2026')
pr('היתר אזור הגבול','כ־260,000 VND (כ־10 דולר)','חובה לכל תייר זר. לבדוק אם הוא כלול במחיר הסיור')
pr('אוטובוס 86','כ־50,000 VND')
pr('רכבל לפאנסיפאן','כ־850,000 VND','הלוך־חזור למבוגר')
# הפיליפינים
pr('סירה מרציף Caticlan','כ־50–60 PHP לאדם')
pr('סיור איים A/B/C/D','כ־1,200–2,000 PHP לאדם')
# יפן
pr('נריטה ל־Ueno/Nippori','2,580 ¥','כ־40 דק׳; מ־13.3.2027 המחיר 2,780 ¥')
pr('KIX לנאמבה ב־Nankai Rapi:t','כ־1,410 ¥ בכרטיס דיגיטלי, כ־1,670 ¥ בתחנה')
pr('אוטובוס Nohi לשיראקאווה־גו','כ־2,900 ¥','המחיר מ־1.12.2026; להזמין מקום מראש')
rep('אוטובוס כ־2,600 ין לכיוון (כ־62 ₪)','אוטובוס כ־2,900 ין לכיוון (כ־60 ₪)')
n=b.count('כ־14,400 ¥');assert n>=2,n;b=b.replace('כ־14,400 ¥','כ־14,170 ¥')
pr('כניסה לטירת שורי','1,000 ¥','המחיר מהפתיחה המחודשת ב־23.11.2026. לאולם הראשי (Seiden) מזמינים שעה מראש')
# סרי לנקה
pr('שיט לצפייה בלווייתנים','כ־11,000–20,000 LKR')
pr('כרטיס SIM תיירים של Dialog','כ־1,400–2,450 LKR',None,2)
pr('רישיון נהיגה זמני לתיירים','כ־15,000 LKR לחודש','לפי מדריכים מקומיים, המחיר עלה מ־2,000. לוודא בדלפק')
# הודו
pr('שייט באגם פיצ׳ולה','בערך 700–900 ₹')
# מחירי תחבורה בתאילנד שחושבו בשער ישן
def tp(route,meth,new):
    global b
    i=b.index('"'+route+'"');j=b.index(meth,i);q=re.compile(r'("p": ?")[^"]*"').search(b,j)
    assert j-i<6000 and q.start()-j<400,(route,meth);b=b[:q.start()]+q[1]+new+'"'+b[q.end():]
T=b.index('window.__TP=')
assert T>0
tp('בנגקוק|צ׳יאנג מאי','רכבת לילה, מחלקה ראשונה','כ־145–160 ₪ לאדם (1,446–1,646 באט)')
tp('בנגקוק|צ׳יאנג מאי','רכבת לילה, מחלקה שנייה','כ־93–102 ₪ לאדם (938–1,038 באט)')
tp('קו טאו|קו פנגן','קטמרן מהיר Lomprayah','כ־50–65 ₪ לאדם (500–660 באט)')
tp('קו טאו|קו פנגן','Seatran Discovery','כ־42–64 ₪ לאדם (430–650 באט)')
tp('קו טאו|קו פנגן','Songserm','כ־35 ₪ לאדם (כ־350 באט)')
tp('צ׳יאנג מאי|פאי','מיניוואן (Prempracha','כ־15–35 ₪ לאדם (150 באט בתחנה, עד 355 באונליין)')
b,n=re.subn(r'("n":"Royal Botanic Gardens, Peradeniya".{0,900}?"p":")(?:[^"\\]|\\.)*"','\\1כ־3,540 רופי לזר (כ־36 ₪)"',b);assert n==1,n
# ---- שערים ----
R={'THB':.0986,'LAK':.000149,'VND':.000129,'PHP':.0523,'LKR':.01007,'KHR':.00084,'USD':3.364,'INR':.036,'JPY':.02064}
OLD={'THB':'0.0969','LAK':'0.00014','VND':'0.000115','PHP':'0.052','LKR':'0.0100?','KHR':'0.00074','USD':'3.0','INR':'0.034','JPY':'0.0194'}
k=0
for c,o in OLD.items():
    o=o.replace('.','\\.')
    b,n1=re.subn(r'(\b'+c+r': )'+o+r'(?=[,\s}])',lambda m:m[1]+str(R[c]),b)
    b,n2=re.subn(r'(\["'+c+r'", "[^"]*", )'+o+r'(?=\])',lambda m:m[1]+str(R[c]),b);k+=n1+n2
    print(c,n1,n2)
rep('const RATES_DATE = "15.12.2026"','const RATES_DATE = "31.12.2026"')
C={'THB':r'(?:THB|באט|฿)','VND':r'(?:VND|דונג|₫)','LAK':r'(?:LAK|קיפ)','PHP':r'(?:PHP|פזו|פסו|₱)','LKR':r'(?:LKR|רופי)','INR':r'(?:INR|₹|רופי)','JPY':r'(?:JPY|¥|ין)','USD':r'(?:USD|\$|דולר)'}
N=r'(\d[\d,]*(?:\.\d+)?)(?:[–-](\d[\d,]*(?:\.\d+)?))?'
f=lambda x:float(x.replace(',',''))
def rnd(x): return 10*round(x/10) if x>=300 else 5*round(x/5) if x>=50 else max(1,round(x))
def near(a,A): return abs(a-A)<=1 and a<=15
def fm(x): return f'{x:,.0f}' if x==int(x) else f'{x:g}'
log=[];skip=[]
pat=re.compile(N+r'(\s?)([^\d"₪()]{0,14}?)([^"₪()]{0,45}?)(\((?:כ־|כ-|בערך |‎|₪)*)'+N+r'(\s?₪)')
pat2=re.compile(r'((?:כ־|בערך )?)'+N+r'( ₪[^"₪()]{0,30}\((?:כ־|מ־|בערך )*)'+N+r'( ?(?:דונג|קיפ|¥|₹|דולר|באט|פסו|פזו)\))')
def cur(t,avg,sh):
    best=None
    for c,x in C.items():
        if re.search(x,t):
            q=sh/avg/R[c]
            if .75<q<1.35 and (best is None or abs(q-1)<abs(best[1]-1)): best=(c,q)
    return best
def go(m):
    t=m[0];pre=b[max(0,m.start()-3):m.start()]
    lo,hi=f(m[1]),f(m[2] or m[1]);a,z=f(m[7]),f(m[8] or m[7])
    if lo+hi<=0 or len(re.findall(r'\d[\d,]*',m[4]+m[5]))>0: return t
    r=cur(pre+t[:m.start(6)-m.start()],lo+hi,a+z)
    if not r: skip.append(t);return t
    if abs(r[1]-1)<.05: return t
    A,Z=rnd(lo*R[r[0]]),rnd(hi*R[r[0]])
    if near(a,A) and near(z,Z): return t
    s=fm(A) if not m[2] or A==Z else fm(A)+'–'+fm(Z)
    if s==(m[7]+('–'+m[8] if m[8] else '')): return t
    o=t[:m.start(7)-m.start()]+s+m[9];log.append(t+'  =>  '+s);return o
b=pat.sub(go,b)
def go2(m):
    t=m[0];a,z=f(m[2]),f(m[3] or m[2]);lo,hi=f(m[5]),f(m[6] or m[5])
    r=cur(m[7],lo+hi,a+z)
    if not r: skip.append(t);return t
    if abs(r[1]-1)<.05: return t
    A,Z=rnd(lo*R[r[0]]),rnd(hi*R[r[0]])
    if near(a,A) and near(z,Z): return t
    s=fm(A) if A==Z else fm(A)+'–'+fm(Z)
    log.append(t+'  =>  '+s);return m[1]+s+t[m.end(3)-m.start() if m[3] else m.end(2)-m.start():]
b=pat2.sub(go2,b)
# "400 באט לאדם, כ-90-110 ש"ח לשניים": הסכום לשניים
pat3=re.compile(N+r'( ?(?:באט|פזו|פסו)(?: לאדם)?(?: כולל ארוחה)?, כ-)'+N+r'( ש(?:\\"|״)ח לשניים)')
def go3(m):
    t=m[0];lo,hi=f(m[1])*2,f(m[2] or m[1])*2;a,z=f(m[4]),f(m[5] or m[4])
    r=cur(m[3],lo+hi,a+z)
    if not r: skip.append(t);return t
    if abs(r[1]-1)<.05: return t
    A,Z=rnd(lo*R[r[0]]),rnd(hi*R[r[0]]);s=fm(A) if A==Z else fm(A)+'-'+fm(Z)
    log.append(t+'  =>  '+s);return t[:m.start(4)-m.start()]+s+m[6]
b=pat3.sub(go3,b)
# "¥6,000–7,900 (בערך ₪145–190)": הסימן לפני המספר
pat4=re.compile(r'(¥)'+N+r'([^"()₪]{0,50}\([^"()₪]{0,12}₪)'+N+r'(?=\))')
def go4(m):
    t=m[0];lo,hi=f(m[2]),f(m[3] or m[2]);a,z=f(m[5]),f(m[6] or m[5])
    r=cur('¥',lo+hi,a+z)
    if not r: skip.append(t);return t
    A,Z=rnd(lo*R['JPY']),rnd(hi*R['JPY'])
    if abs(r[1]-1)<.05 or (near(a,A) and near(z,Z)): return t
    s=fm(A) if A==Z else fm(A)+'–'+fm(Z)
    log.append(t+'  =>  '+s);return t[:m.start(5)-m.start()]+s
b=pat4.sub(go4,b)
open(p,'w',encoding='utf8').write(b)
open('/tmp/claude-0/s/425635929697/scratchpad/fx.log','w').write('\n'.join(log)+'\n=== skip\n'+'\n'.join(skip))
print('fix204 ok',k,len(log),len(skip))
