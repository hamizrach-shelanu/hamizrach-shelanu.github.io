import json,sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
i=s.index('window.__RECS=');j=s.index('\n',i);raw=s[i+len('window.__RECS='):j];semi=raw.endswith(';')
R=json.loads(raw.rstrip(';'))
lst=R['הוי אן'];assert not any(x['id']=='ha-lynn' for x in lst)
lst.append({"id":"ha-lynn","n":"Lynn Hair Wash & Eyelash","cat":"ספא",
 "d":"חפיפת ראש וייטנאמית מסורתית עם עיסוי ראש, בסלון קטן ורגוע בעיר העתיקה. בביקורות כותבים שעיסוי הראש הוא הטוב ביותר שהיה להם, ומקבלים מגבת קרה ותה בסוף.",
 "c":"יש שם שני טיפולים של שעה. מבקשים את הטיפול מהמדריך שלהם (בקישור לאתר שלהם בכרטיס הזה), עם קשת המים החמימים וחליטת הצמחים. כדאי להזמין מראש בוואטסאפ או באתר.",
 "p":"כ־350,000 דונג (כ־45 ₪) לאדם, לפי האתר שלהם",
 "m":"ציון 5.0 · כ־28 ביקורות (Tripadvisor)",
 "u":"https://www.google.com/maps/search/?api=1&query=Lynn+Hair+Wash+Eyelash+Extensions+8%2F10+Nguyen+Thi+Minh+Khai+Hoi+An",
 "w":"https://lynnhairwasheyelash.com/blog/best-vietnamese-hair-wash-in-hoi-an-authentic-herbal-head-spa-guide-2026","ig":"","ph":"",
 "dist":"בעיר העתיקה, ליד הגשר היפני (8/10 Nguyễn Thị Minh Khai)","far":False,"cp":"המלצה של מטיילים שהיו שם."})
s=s[:i]+'window.__RECS='+json.dumps(R,ensure_ascii=False,separators=(',',':'))+(';' if semi else '')+s[j:]
open(dst,'w',encoding='utf-8').write(s);print('hoi an recs',len(lst))
