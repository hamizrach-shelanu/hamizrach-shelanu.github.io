# uf118 (18.12.2026, Talia: "תתקן את כל מה שלא נכון", "שייה ... תוריד אותה"): fact fixes from the 18.12 audit + Shaya Resort removed.
import sys,re,json
d=sys.argv[1]
def _esc(t): return ''.join(c if ord(c)<128 else '\\u%04X'%ord(c) for c in t)
p=d+'/bundle.js';s=open(p,encoding='utf8').read()
def R(a,b,n=None,src=None):
    global s
    c=s.count(a); assert c>=1 and (n is None or c==n),(a[:60],c); s=s.replace(a,b)
# Sri Lanka ETA: Israel is on the free list (gazette 25.5.2026)
R('מאז 25.5.2026 הוא אמור להיות בחינם ל־40 מדינות, אבל לא מצאנו אישור רשמי שישראל ביניהן. אם לא, בערך 50 דולר.','מאז 25.5.2026 הוא בחינם לבעלי דרכון ישראלי (ישראל ברשימת 40 המדינות), אבל עדיין חובה להגיש אותו מראש.',1)
# Laos emergency numbers (UK FCDO, Canada): 1191 / 1195
R('["לאוס", [["משטרה", "191"], ["אמבולנס", "195"]], "", "אין שגרירות ישראל בלאוס: מטפלת השגרירות בהאנוי, +84 24 3718 7500", "יש מקורות שכותבים 1191 ו־1195. לרוב מהיר יותר להגיע ישר למרפאה"]',
  '["לאוס", [["משטרה", "1191"], ["אמבולנס", "1195"]], "", "אין שגרירות ישראל בלאוס: מטפלת השגרירות בהאנוי, +84 24 3718 7500", "אם לא עונים, לנסות 191 או 195. לרוב מהיר יותר להגיע ישר למרפאה"]',1)
# Na Teuy station is ~40 km from Luang Namtha, not 25
for a,b in [('התחנה נה טוי כ־25 ק״מ מהעיירה','התחנה נה טוי כ־30–40 ק״מ מהעיירה'),('ועוד כ־25 ק״מ לעיירה','ועוד כ־40 ק״מ לעיירה'),('(Na Teuy / Natuey), כ־25 ק״מ מהעיירה','(Na Teuy / Natuey), כ־40 ק״מ מהעיירה')]:
    if a in s: s=s.replace(a,b)
assert 'נה טוי כ־25' not in s
# Cambodia e-visa: some 2026 guides say 30$, others 36$
R('ויזה אלקטרונית באתר evisa.gov.kh (כ־36 דולר)','ויזה אלקטרונית באתר evisa.gov.kh (כ־30–36 דולר)')
# India: no extension of the e-Tourist visa; a longer trip needs the 1-year visa
R('תצטרכו הארכה במקום או ויזה ארוכה יותר.','${c === "הודו" ? "בהודו אין הארכה: צריך ויזה אלקטרונית לשנה (עד 90 יום ברצף בכל כניסה)." : "תצטרכו הארכה במקום או ויזה ארוכה יותר."}',1)
# prices in the right field
R('"p":"בערך 8–9$ לאדם (כ־30 ₪) עם בירה בלי הגבלה באתרי הזמנות; סירות עץ כ־25$ (כ־90 ₪)"','"p":"כ־11–18$ לאדם (כ־40–65 ₪), עם בירה בלי הגבלה כ־17–25$"')
R('"c":"גלים בעונת הרוחות","p":"כ-20 דקות בטריסיקל"','"c":"גלים בעונת הרוחות. כ־3–4 ק״מ מ־D\'Mall, כ־20 דקות בטריסיקל.","p":"כניסה חינם; טריסיקל פרטי כ־150 פזו"')
R('"c":"סיורי יום רבים תיירותיים מאוד; לבחור קבוצה קטנה.","p":"כשעתיים נסיעה"','"c":"סיורי יום רבים תיירותיים מאוד; לבחור קבוצה קטנה. כ־85 ק״מ מהעיר, כשעתיים ברכב.","p":"לא בדקנו מחיר עדכני לסיור"')
# Bach Ma reopened 1.1.2026 with limits
R('עדיף סיור מאורגן או נהג, כי בתוך הפארק צריך עוד הסעה.','עדיף סיור מאורגן או נהג, כי בתוך הפארק צריך עוד הסעה. אחרי המפולות של 2025 הפארק נפתח שוב עם הגבלות (רכבים רק עד חלק מהדרך), אז כדאי לבדוק לפני שיוצאים.')
# Moonlight: "wood-fired" had no source
R('פיצה דקה מתנור עצים, ספרים','פיצה דקה, ספרים')
# Shaya Resort: removed (Talia 18.12.2026: reviews not good)
def drop_obj(s,key):
    n=0
    while True:
        i=s.find(key)
        if i<0: return s,n
        st=s.rfind('{',0,i); depth=0; j=st; q=False
        while True:
            ch=s[j]
            if q:
                if ch=='\\': j+=2; continue
                if ch=='"': q=False
            elif ch=='"': q=True
            elif ch=='{': depth+=1
            elif ch=='}':
                depth-=1
                if depth==0: break
            j+=1
        a,b=st,j+1
        k=b
        while s[k] in ' \n': k+=1
        if s[k]==',': b=k+1
        else:
            k=a-1
            while s[k] in ' \n': k-=1
            if s[k]==',': a=k
        s=s[:a]+s[b:]; n+=1
s,n1=drop_obj(s,'"n":"Shaya Resort'); s,n2=drop_obj(s,'"n": "Shaya Resort')
s=re.sub(r'"Shaya Resort(?: \(שיייה\))?":null,','',s)
s,k=re.subn(r'\n[ \t]*shaya: card\(\{.*?\}\),(?=\n)','',s); assert k==1,('card',k)
s=s.replace("l: ['shaya', 'villadepai', 'famhouse']","l: ['villadepai', 'famhouse']")
s,k=re.subn(r'\["Shaya Resort","[^"]*","[^"]*"\],\s*','',s); assert k==2,('alt',k)
assert 'Shaya' not in s,'shaya left'
open(p,'w',encoding='utf8').write(s)
m=open(d+'/main.js',encoding='utf8').read()
a=_esc('לתחנה נה טוי, כ־25 ק״מ מהעיירה')
if a in m: m=m.replace(a,_esc('לתחנה נה טוי, כ־30–40 ק״מ מהעיירה'))
assert _esc('נה טוי, כ־25') not in m and 'נה טוי, כ־25' not in m
open(d+'/main.js','w',encoding='utf8').write(m)
print('fix118 ok', n1+n2)
