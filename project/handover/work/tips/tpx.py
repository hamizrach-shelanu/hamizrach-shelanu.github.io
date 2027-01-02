# מחיר (₪) וזמן (דקות) להשוואה בין אפשרויות מעבר, מתוך הטקסט שמוצג
import json,re
FX={'באט':.0986,'THB':.0986,'קיפ':.000149,'LAK':.000149,'דונג':.000129,'VND':.000129,'פסו':.0523,'PHP':.0523,'₹':.036,'רופי':.01007,'LKR':.01007,'¥':.02064,'ין':.02064,'דולר':3.364,'$':3.364,'USD':3.364,'₪':1}
NUM=r'(\d[\d,]*(?:\.\d+)?)'
def cost(p):
    m=re.search(NUM+r'(?:[–-]'+NUM+r')? ?₪',p)
    if not m:
        m=re.search(NUM+r'(?:[–-]'+NUM+r')? ?(באט|THB|קיפ|LAK|דונג|VND|פסו|PHP|₹|רופי|LKR|¥|ין|דולר|\$|USD)',p)
        if not m:return None
    f=lambda x:float(x.replace(',',''))
    v=f(m[1]) if not m[2] else (f(m[1])+f(m[2]))/2
    return round(v*(FX[m[3]] if m.lastindex and m.lastindex>=3 and m[3] else 1))
def mins(t):
    q=t.split('מדלת לדלת')[0] if 'מדלת לדלת' in t else t
    if 'מדלת לדלת' in t:
        q=q.split(',')[-1].split('(')[-1]
    q=q.replace('כשעתיים וחצי','2.5 שעות').replace('כשעתיים','2 שעות').replace('כשעה וחצי','1.5 שעות').replace('כשעה','1 שעות')
    m=re.search(NUM+r'(?:[–-]'+NUM+r')? ?(ש׳|שעות|שעה|דק׳|דקות)',q)
    if not m:return None
    v=float(m[1]) if not m[2] else (float(m[1])+float(m[2]))/2
    return round(v*(1 if m[3].startswith('דק') else 60))
