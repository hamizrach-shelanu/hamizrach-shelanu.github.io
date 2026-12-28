# שבעה מקומות שטליה אישרה ב-28.12.2026 (לאוס ונארה). שימוש: python3 recs174.py out . רץ אחרי fix171 ולפני way
import sys,json
o=sys.argv[1];p=o+'/bundle.js';s=open(p,encoding='utf8').read()
G='https://www.google.com/maps/search/?api=1&query='
R=[ # עוגן (המלצה קיימת באותו יעד), id, שם, קטגוריה, תיאור, הערה, מחיר, ציון, חיפוש במפה, מרחק, רחוק, קואורדינטות
("ln-nightmarket","ln-lais","Lai's Place","מסעדה","מסעדה לאוסית עם תפריט גדול ואפשרויות צמחוניות וטבעוניות. מתאימה למי שרוצה להתחיל להכיר את האוכל המקומי.","לא מצאנו ביקורות מהחודשים האחרונים או שעות מדויקות, אז כדאי לבדוק במפה לפני שהולכים.","","Tripadvisor 4.5 · 119","Lai%27s+Place+Luang+Namtha+Laos","כ־2 דק׳ ברגל מהשוק הלילי",False,[21.002449,101.410409]),
("thk-lacasa","thk-rock","The Rock Viewpoint","אטרקציה","תצפית על יער של סלעים מחודדים, עם אומגות, גשרי חבלים ומסלולי טיפוס מאובטחים. אחת העצירות הבולטות בלופ.","עמוס בצהריים, וחלק מהמסלולים קשים. נפתח ב־8:00. שעת הסגירה שונה בין המקורות, אז עדיף להגיע מוקדם.","תצפית כ־50,000 קיפ (כ־7 ₪), סיור אומגות של שעתיים כ־30–40 דולר (כ־90–120 ₪)","","The+Rock+Viewpoint+Khammouane+Laos","בלופ, על כביש 8 באזור קון קאם",True,[18.178105,104.483864]),
("dd-mamaleuah","dd-keas","Kea's Backpackers Paradise","מסעדה","מסעדה ובר עם מרפסת קטנה מעל הנהר, מקום אהוב לשקיעה. מבקרים משבחים את המבורגר הדלעת, הקארי והפיש אנד צ׳יפס.","המקום קטן, ומשלמים רק במזומן. רוב הביקורות לא מהשנה האחרונה, אז כדאי לבדוק שפתוח.","","Tripadvisor 4.8 · 131","Kea%27s+Backpackers+Paradise+Don+Det+Laos","בדון דט",False,None),
("dd-mamaleuah","dd-tanon","Mama Tanon Cafe","בית קפה","בית קפה רגוע עם ערסלים והרבה אפשרויות טבעוניות, טוב במיוחד לארוחת בוקר. אפשר גם לשכור אופניים.","מעט ביקורות. התפריט לא תמיד מסמן מה טבעוני, אז כדאי לשאול.","","Tripadvisor 4.8 · 16","Mama+Tanon+Cafe+Don+Det+Laos","בדון דט",False,None),
("dd-khonphapheng","dd-kayak","יום קיאקים בין האיים","סיור","יום שיט בקיאק עם מדריך, לרוב עם מפלים, ארוחת צהריים וניסיון לראות דולפינים.","לא תמיד רואים דולפינים, והיום ארוך ומעייף לידיים. לפני שמזמינים כדאי לשאול מה כלול ולהשוות בין סוכנויות.","כ־550,000–990,000 קיפ (כ־77–140 ₪)","","Kayaking+Don+Det+Laos","יוצאים מדון דט",False,None),
("r3-kamaiki","jp-rokumei","ROKUMEI COFFEE","בית קפה","בית קלייה עם קפה מצוין וקרואסונים טריים, ליד תחנת קינטטסו נארה. נבחר לרשימת 100 בתי הקפה של טבלוג במערב יפן ל־2025.","עמוס, ולפעמים מחכים 15–20 דק׳. לפי רוב המקורות פתוח כל יום 8:00–18:00.","סט בוקר או מאפה כ־850–1,100 ין (כ־20–25 ₪)","Tabelog 3.60 · 645","ROKUMEI+COFFEE+CO.+NARA","כ־2 דק׳ ברגל מתחנת קינטטסו נארה",False,[34.683634,135.827525]),
("r3-kamaiki","jp-housekibako","Housekibako","בית קפה","קאקיגורי, קרח מגורד עם רטבים ותוספות שמתחלפים לפי העונה.","סגור בחמישי. מתמלא מהר, אז כדאי להזמין מקום מראש באתר שלהם.","מנה כ־1,500–1,800 ין","Tripadvisor 4.4 · 61","Housekibako+Nara","ברחוב הקניות מוצ׳יידונו, כ־8 דק׳ ברגל מתחנת קינטטסו נארה",False,[34.680177,135.828933])]
cats=set()
import re
D=set(re.findall(r'"cat":"([^"]+)"',s))
for a,i,n,c,d,w,pr,m,q,ds,far,xy in R:
    assert f'"id":"{i}"' not in s and c in D,(i,c)
    k=s.index('{"id":"%s"'%a);assert s.count('{"id":"%s"'%a)==1,a
    _,e=json.JSONDecoder().raw_decode(s[k:]);e+=k
    r=dict(id=i,n=n,cat=c,d=d,c=w,p=pr,m=m,u=G+q,w="",ig="",ph="",dist=ds,far=far,cp="")
    s=s[:e]+','+json.dumps(r,ensure_ascii=False,separators=(',',':'))+s[e:]
    if xy:
        t='"%s": ['%a
        if t in s: s=s.replace(t,'"%s": %s, %s'%(i,json.dumps(xy),t),1)
open(p,'w',encoding='utf8').write(s)
p=o+'/maps.json';M=json.load(open(p,encoding='utf8'));n=0
for r in R:
    if not r[11]: continue
    for v in M.values():
        b=v.get('bb')
        if r[0] in v.get('pins',{}) and b[0]<r[11][1]<b[2] and b[1]<r[11][0]<b[3]: v['pins'][r[1]]=r[11];n+=1
json.dump(M,open(p,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print('recs174',len(R),'pins',n)
